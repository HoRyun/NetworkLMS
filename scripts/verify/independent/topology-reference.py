"""Independent Tier A path oracle. Uses ipaddress and breadth-first L2 reachability.
Not a simulator for MAC learning, loops, convergence, or hardware behavior.
Never consumes primary output, expectedStatus, copied keys, or visualizations.
"""
from collections import deque
from ipaddress import IPv4Address as IP, IPv4Network as NET
import json
import sys

class Unsupported(Exception):
    pass

def reference(t, s):
    if s.get("macTable") or "macElapsedSeconds" in s or "macAgeSeconds" in s:
        raise Unsupported("MAC learning/aging state")
    devices = {d["id"]: d for d in t["devices"]}
    ports, by_ip, attached = {}, {}, {}
    for d in devices.values():
        if d["kind"] not in ("host", "switch", "router"):
            raise Unsupported("device kind")
        for p in d["interfaces"]:
            k = d["id"] + "/" + p["id"]
            if k in ports:
                raise ValueError("duplicate port")
            ports[k] = dict(p, device=d["id"], parent=None)
            for q in p.get("subinterfaces", []):
                qk = d["id"] + "/" + q["id"]
                if qk in ports:
                    raise ValueError("duplicate logical port")
                ports[qk] = dict(q, device=d["id"], parent=k, mode="routed")
    for k, p in ports.items():
        if "ip" in p:
            address = IP(p["ip"])
            prefix = p["prefix"]
            if type(prefix) is not int or not 24 <= prefix <= 32:
                raise ValueError("invalid endpoint prefix")
            subnet = NET(f'{address}/{prefix}', strict=False)
            if prefix <= 30 and address in (subnet.network_address, subnet.broadcast_address):
                raise ValueError("invalid endpoint host address")
            if not any(address in NET(block) for block in ("192.0.2.0/24", "198.51.100.0/24", "203.0.113.0/24")):
                raise ValueError("invalid synthetic endpoint address")
            if address in by_ip:
                raise ValueError("duplicate address")
            by_ip[address] = k
    link_ids = set()
    for link in t["links"]:
        a, b = link["a"], link["b"]
        if link["id"] in link_ids or a not in ports or b not in ports or a in attached or b in attached or a == b:
            raise ValueError("invalid link")
        link_ids.add(link["id"])
        attached[a] = (b, link)
        attached[b] = (a, link)
    dead_links, dead_devices = set(s.get("downLinks", [])), set(s.get("downDevices", []))
    if not dead_links <= link_ids or not dead_devices <= set(devices):
        raise ValueError("unknown fault")
    source, dest = s["source"], IP(s["dstIP"])
    src = ports[source]
    arp = s.get("arpOnly") is True
    proto = "ARP" if arp else s.get("protocol", "ICMP")
    if proto not in ("ARP", "ICMP", "TCP", "UDP"):
        raise Unsupported("transport")
    source_ip = IP(src["ip"])
    def network(p):
        return NET(f'{p["ip"]}/{p["prefix"]}', strict=False)
    def wire_tag(p, vlan):
        if p["mode"] == "trunk":
            return (vlan in p.get("allowed", []), None if vlan == p.get("nativeVlan") else vlan)
        if p["mode"] == "access":
            return (vlan == p.get("vlan"), None)
        return (True, None)
    def ingress(p, tag):
        if p["mode"] == "trunk":
            value = p.get("nativeVlan") if tag is None else tag
            return value if value in p.get("allowed", []) else None
        if tag is not None:
            return None
        return p["vlan"] if p["mode"] == "access" else 0
    next_ip = dest if dest in network(src) else IP(src["gateway"]) if src.get("gateway") else None
    dst_mac = s.get("dstMAC")
    if dst_mac is None and next_ip is not None and next_ip in network(src) and next_ip in by_ip:
        dst_mac = ports[by_ip[next_ip]]["mac"]
    if dst_mac is None:
        return {"status": "BLACKHOLE", "deliveries": []}
    dst_mac = dst_mac.lower()
    # A queue traverses each broadcast domain. A router starts a new domain.
    def domain(start, src_mac, dst_mac, ttl):
        p = ports[start]
        tag = None
        if p["parent"]:
            ok, tag = wire_tag(ports[p["parent"]], p["vlan"])
            if not ok:
                return []
        queue = deque([(start, tag, [], [], frozenset())])
        reached = []
        while queue:
            out, tag, hops, fields, seen = queue.popleft()
            logical = ports[out]
            physical = ports[logical["parent"] or out]
            key = logical["parent"] or out
            if physical["device"] in dead_devices or key not in attached:
                continue
            peer, link = attached[key]
            target = ports[peer]
            d = target["device"]
            if link["id"] in dead_links or link.get("up") is False or d in dead_devices:
                continue
            speed_a, speed_b = physical.get("speedMbps"), target.get("speedMbps")
            duplex_a, duplex_b = physical.get("duplex"), target.get("duplex")
            if speed_a is not None and speed_b is not None and speed_a != speed_b:
                continue
            if duplex_a in ("half", "full") and duplex_b in ("half", "full") and duplex_a != duplex_b:
                continue
            vlan = ingress(target, tag)
            if vlan is None:
                continue
            row = dict(link=link["id"], from_=out, to=peer, srcMAC=src_mac, dstMAC=dst_mac,
                       srcIP=str(source_ip), dstIP=str(dest), vlanTag=tag, ttl=None if arp else ttl,
                       protocol=proto, srcPort=s.get("srcPort"), dstPort=s.get("dstPort"))
            row["from"] = row.pop("from_")
            path, wire = hops+[d], fields+[row]
            if devices[d]["kind"] == "switch":
                if d in seen:
                    raise Unsupported("L2 loop")
                for candidate in devices[d]["interfaces"]:
                    k = d + "/" + candidate["id"]
                    if k == peer:
                        continue
                    ok, output_tag = wire_tag(candidate, vlan)
                    if ok:
                        queue.append((k, output_tag, path, wire, seen | {d}))
                continue
            if target["mode"] == "trunk":
                choices = [k for k, q in ports.items() if q.get("parent") == peer and q.get("vlan") == vlan]
                if len(choices) != 1:
                    continue
                peer = choices[0]
            reached.append((peer, path, wire))
        return reached
    def choose_route(router):
        candidates = []
        for k, p in ports.items():
            if p["device"] == router and "ip" in p and dest in network(p):
                candidates.append((network(p).prefixlen, 0, "connected", 0, k, dest))
        for r in devices[router].get("routes", []):
            n = NET(r["prefix"], strict=False)
            ad = r.get("ad", 1)
            if dest in n and ad < 255:
                candidates.append((n.prefixlen, ad, r.get("source", "static"), r.get("metric", 0),
                                   router + "/" + r["interface"], IP(r["nextHop"]) if r.get("nextHop") else dest))
        if not candidates:
            return None
        prefix = max(x[0] for x in candidates)
        eligible = [x for x in candidates if x[0] == prefix]
        ad = min(x[1] for x in eligible)
        eligible = [x for x in eligible if x[1] == ad]
        if len({x[2] for x in eligible}) != 1:
            return None
        metric = min(x[3] for x in eligible)
        best = [x for x in eligible if x[3] == metric]
        return best[0] if len(best) == 1 else None
    deliveries = []
    queue = deque([(source, src["mac"].lower(), dst_mac, s.get("ttl", 64), [src["device"]], [], frozenset())])
    while queue:
        start, sm, dm, ttl, hops, fields, routers = queue.popleft()
        for peer, path, wire in domain(start, sm, dm, ttl):
            p = ports[peer]
            d = p["device"]
            own = dm == p["mac"].lower()
            ip_match = dest == IP(p["ip"])
            completed = False
            if arp:
                completed = ip_match and (own or dm == "ff:ff:ff:ff:ff:ff")
            elif devices[d]["kind"] == "host":
                is_broadcast = dm == "ff:ff:ff:ff:ff:ff" and (dest == IP("255.255.255.255") or
                    network(p).prefixlen <= 30 and dest == network(p).broadcast_address)
                group_mac = "01:00:5e:%02x:%02x:%02x" % ((int(dest)>>16)&127, (int(dest)>>8)&255, int(dest)&255)
                is_group = dest.is_multicast and dm == group_mac and dm in [x.lower() for x in p.get("multicastMACs", [])]
                completed = own and ip_match or is_broadcast or is_group
            elif own:
                # Router local delivery is a device-wide lookup, before forwarding TTL.
                local_addresses = {addr for addr, key in by_ip.items() if ports[key]["device"] == d}
                completed = dest in local_addresses
                if not completed and ttl > 1:
                    if d in routers:
                        raise Unsupported("L3 loop")
                    r = choose_route(d)
                    if r is not None:
                        out, next_ip = r[4], r[5]
                        q = ports.get(out)
                        if q and "ip" in q and next_ip in network(q) and next_ip in by_ip:
                            queue.append((out, q["mac"].lower(), ports[by_ip[next_ip]]["mac"].lower(),
                                          ttl-1, hops+path, fields+wire, routers | {d}))
            if completed:
                deliveries.append(dict(hops=hops+path, fields=fields+wire))
    return {"status": "DELIVERED" if deliveries else "BLACKHOLE", "deliveries": deliveries}

def run(case):
    try:
        return reference(case["topology"], case["scenario"])
    except Unsupported as e:
        return {"status": "NOT RUN", "reason": str(e)}
    except (ValueError, KeyError, TypeError, IndexError) as e:
        return {"status": "ERROR", "reason": type(e).__name__ + ": " + str(e)}

if __name__ == "__main__":
    print(json.dumps([run(case) for case in json.load(sys.stdin)], ensure_ascii=False))
