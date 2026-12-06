"""Second implementation of SPEC.md. Standard library only; no Node code imported."""
import collections
import json
import re
import struct
import sys
import unicodedata

def text(x):
    return isinstance(x, str) and bool(x.strip())

def integer(x):
    return type(x) is int or type(x) is float and x.is_integer()

def valid(q):
    c, k = q.get("choices"), q.get("correctIndex")
    return isinstance(c, list) and bool(c) and all(map(text,c)) and integer(k) and 0 <= k < len(c)

def c02(d):
    a,b=d["baseline"],d["current"]
    out=set()
    for field,code in [("ids","ID_MISSING"),("storage","STORAGE_CHANGED"),("payload","PAYLOAD_CHANGED")]:
        if set(a[field])-set(b[field]): out.add(code)
    if any(len(set(x["ids"]))!=len(x["ids"]) for x in (a,b)): out.add("ID_DUPLICATE")
    return out

def c04(items):
    out=set()
    for q in items:
        if not valid(q):
            out.add("ANSWER_INDEX")
            continue
        c,k=q["choices"],int(q["correctIndex"])
        if not text(q.get("explanation")): out.add("EXPLANATION_MISSING")
        if not integer(q.get("explanationKey")): out.add("EXPLANATION_KEY_MISSING")
        elif q["explanationKey"]!=k: out.add("EXPLANATION_KEY_CONTRADICTION")
        if text(q.get("answer")) and q["answer"]!=c[k]: out.add("EXPLANATION_KEY_CONTRADICTION")
        r=q.get("distractorReasons")
        if not isinstance(r,list) or len(r)!=len(c) or any(not text(v) for i,v in enumerate(r) if i!=k):
            out.add("DISTRACTOR_REASON_MISSING")
    return out

def catch_all(value):
    s=unicodedata.normalize("NFKC",value).strip()
    if re.search(r"all of the above|none of the above|모두 정답|모두 해당|위의 모두|해당 없음",s,re.I):
        return True
    if re.fullmatch(r"(?:all|none)\s+of\s+these(?:\s+(?:answers|options|choices))?[.!?。]?",s,re.I):
        return True
    # Separate implementation of standalone quantifier + reference to answer options.
    words = re.sub(r"[.!?。]$", "", s).casefold().split()
    if words and words.pop(0) in ("all", "none"):
        if words and words[0] == "of":
            words.pop(0)
        if words and words[0] in ("the", "these", "those"):
            words.pop(0)
        if words and words[0] in ("above", "following", "listed", "given", "previous", "preceding"):
            words.pop(0)
        if len(words) == 1 and words[0] in ("answers","options","choices","statements","alternatives"):
            return True
    return re.fullmatch(r"(?:위|앞)(?:의)?\s*(?:보기|선택지|항목|답안)\s*(?:모두|전부)(?:\s*(?:정답|오답|해당|아님))?[.!?。]?",s) is not None

def c06(items):
    if not items or not all(map(valid,items)): return {"INVALID_ITEMS"}
    out=set()
    n=len(items)
    positions=collections.Counter(q["correctIndex"] for q in items)
    if max(positions.values())*100>35*n: out.add("POSITION_SHARE")
    def length(x):
        return len(re.sub(r"[\t\n\v\f\r \u00a0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000\ufeff]","",unicodedata.normalize("NFKC",x)))
    longest=0
    for q in items:
        sizes=list(map(length,q["choices"]))
        longest+=sizes[int(q["correctIndex"])]==max(sizes)
        if any(map(catch_all,q["choices"])):
            out.add("CATCH_ALL")
    if longest*100>40*n: out.add("LONGEST_SHARE")
    return out

def checksum(data):
    if len(data)%2: data+=b"\0"
    total=sum(struct.unpack("!"+str(len(data)//2)+"H",data))
    while total>65535: total=(total&65535)+(total>>16)
    return total==65535

def capture(blob):
    if len(blob)<24 or blob[:4]!=b"\xd4\xc3\xb2\xa1" or struct.unpack_from("<I",blob,20)[0]!=1:
        raise ValueError("header")
    major,minor=struct.unpack_from("<HH",blob,4)
    snaplen=struct.unpack_from("<I",blob,16)[0]
    if (major,minor)!=(2,4) or snaplen==0:
        raise ValueError("version or snaplen")
    packets=[]
    pos=24
    while pos<len(blob):
        _,usec,incl,orig=struct.unpack_from("<IIII",blob,pos)
        pos+=16
        frame=blob[pos:pos+incl]
        if len(frame)!=incl or incl!=orig or incl<42 or incl>snaplen or usec>=1000000 or frame[12:14]!=b"\x08\x00":
            raise ValueError("frame")
        ip=frame[14:]
        size=(ip[0]&15)*4
        total=int.from_bytes(ip[2:4],"big")
        if ip[0]>>4!=4 or size<20 or total<size+8 or total>len(ip) or incl>max(60,14+total) or ip[9]!=1 or int.from_bytes(ip[6:8],"big")&0x3fff:
            raise ValueError("IPv4")
        icmp=ip[size:total]
        if not checksum(ip[:size]) or not checksum(icmp): raise ValueError("checksum")
        if icmp[0] not in (0,8) or icmp[1]!=0:
            raise ValueError("ICMP echo type/code")
        packets.append(dict(type=icmp[0],identifier=int.from_bytes(icmp[4:6],"big"),sequence=int.from_bytes(icmp[6:8],"big"),ttl=ip[8]))
        pos+=incl
    return packets

def c13(d):
    a,b=bytes.fromhex(d["first"]),bytes.fromhex(d["second"])
    out=set()
    if a!=b: out.add("PCAP_NONDETERMINISTIC")
    try: packets=capture(a)
    except (ValueError,struct.error,IndexError): return out|{"PCAP_INVALID"}
    exp=d["expected"]
    if len(packets)!=exp["count"] or len(packets)!=len(exp["packets"]): out.add("PCAP_COUNT")
    for actual,wanted in zip(packets,exp["packets"]):
        for key in ("type","identifier","sequence","ttl"):
            if actual[key]!=wanted[key]: out.add("PCAP_"+key.upper())
    return out

def c16(d):
    ids=d["ids"]
    out=set()
    for key,expected,code in [("right",100,"GRADER_ALL_RIGHT"),("wrong",0,"GRADER_ALL_WRONG"),("empty",0,"GRADER_EMPTY_NOT_ZERO")]:
        if d[key]!=expected: out.add(code)
    n=len(ids)
    target=(200*(n-1)+n)//(2*n)
    for i,qid in enumerate(ids):
        if any(x!=target for x in d["selections"][i]) or any(x!=0 for x in d["singleSelections"][i]): out.add("GRADER_FLIP:"+qid)
        if any(x!=target for x in d["keys"][i]) or any(x!=0 for x in d["singleKeys"][i]): out.add("GRADER_FLIPPED_KEY:"+qid)
    for sample in d["multi"]:
        correct=sum(a==b for a,b in zip(sample["selections"],d["correctIndices"]))
        expected=(200*correct+n)//(2*n)
        if sample["score"]!=expected: out.add("GRADER_MULTI_WRONG:"+str(n-correct))
    if len(set(ids))!=n: out.add("GRADER_DUPLICATE_ID")
    return out

if __name__=="__main__":
    request=json.load(sys.stdin)
    fn={"C02":c02,"C04":c04,"C06":c06,"C13":c13,"C16":c16}[request["id"]]
    print(json.dumps(sorted(fn(request["input"])),ensure_ascii=False))
