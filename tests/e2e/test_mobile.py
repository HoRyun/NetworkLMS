"""Lessons must fit a 375x812 phone screen, log no errors, and reveal quiz answers on tap."""
from __future__ import annotations

from playwright.sync_api import Page, expect


def overflow_px(page: Page) -> int:
    """How many CSS pixels the page is wider than the viewport (0 = no sideways scroll)."""
    return page.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")


VIEWPORT_META = '<meta name="viewport" content="width=device-width, initial-scale=1">'


def layout_width(page: Page) -> int:
    """Without a viewport meta tag, mobile browsers lay the page out 980px wide and shrink it."""
    return page.evaluate("document.documentElement.clientWidth")


def test_overflow_detector_catches_wide_page(page: Page):
    page.set_content(VIEWPORT_META + '<div style="width:800px">x</div>')
    assert overflow_px(page) > 0


def test_layout_detector_catches_missing_viewport_meta(page: Page):
    page.set_content("<p>x</p>")
    assert layout_width(page) > 375


def test_no_horizontal_overflow(page: Page, lesson_url: str, lesson_slug: str, screenshot_dir):
    page.goto(lesson_url, wait_until="load")
    page.screenshot(path=str(screenshot_dir / f"{lesson_slug}.png"))
    assert layout_width(page) == 375, "add <meta name=viewport content='width=device-width, initial-scale=1'>"
    assert overflow_px(page) == 0


def test_no_console_errors(page: Page, lesson_url: str):
    errors: list[str] = []
    page.on("console", lambda msg: errors.append(f"console: {msg.text}") if msg.type == "error" else None)
    page.on("pageerror", lambda exc: errors.append(f"pageerror: {exc}"))
    page.goto(lesson_url, wait_until="load")
    page.wait_for_load_state("networkidle")
    assert errors == []


def test_quiz_reveals_answers(page: Page, lesson_url: str):
    page.goto(lesson_url, wait_until="load")
    study_quiz = page.locator("#lessonQuizApp .su-tabs")
    if study_quiz.count():
        study_quiz.get_by_role("button", name="회상 퀴즈").click()
        for _ in range(page.locator("[data-quiz] [data-quiz-item]").count()):
            feedback = page.locator("#lessonQuizApp .su-feedback")
            expect(feedback).to_be_hidden()
            choices = page.locator("#lessonQuizApp .su-choice")
            if choices.count():
                choices.first.click()
            else:
                page.get_by_role("textbox", name="내 답").fill("내 설명")
                page.get_by_role("button", name="모범 답 확인").click()
                expect(feedback).to_be_visible()
                page.get_by_role("button", name="스스로 맞힘").click()
            expect(feedback).to_be_visible()
            page.get_by_role("button", name="다음 문제", exact=False).or_(
                page.get_by_role("button", name="결과 보기", exact=True)
            ).click()
        expect(page.get_by_role("heading", name="회상 결과")).to_be_visible()
        return
    items = page.locator("[data-quiz] [data-quiz-item]")
    assert items.count() >= 3
    for i in range(items.count()):
        item = items.nth(i)
        answer = item.locator("[data-quiz-answer]")
        expect(item.locator("button")).to_have_count(1)
        expect(answer).to_have_count(1)
        expect(answer).to_be_hidden()
        item.locator("button").click()
        expect(answer).to_be_visible()
