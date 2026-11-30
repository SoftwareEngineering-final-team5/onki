"""Run the integrated MVP browser scenarios on two already running local instances."""
import os
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

ROOT = Path(os.environ.get("ONKI_TEST_OUTPUT", str(Path(__file__).resolve().parents[1] / ".local" / "integrated-check")))
ROOT.mkdir(parents=True, exist_ok=True)
ONLINE = os.environ.get("ONKI_ONLINE_URL", "http://127.0.0.1:8765")
OFFLINE = os.environ.get("ONKI_OFFLINE_URL", "http://127.0.0.1:8766")

def route(page, name):
    page.locator(f".sidebar [data-view='{name}']").click()

def select_role(page, actor):
    page.locator("#roleButton").click()
    page.locator(f"[data-action='set-role'][data-role='{actor}']").first.click()

def action(page, name, id=None):
    id_selector = f"[data-id='{id}']" if id else ""
    return page.locator(f"[data-action='{name}']{id_selector}")

def visit_row(page, title):
    return page.locator(".record-row").filter(has_text=title)

def payload(page):
    return page.request.get(ONLINE + "/api/state").json()

def shared(page, member):
    return page.request.get(ONLINE + "/api/family-records", params={"memberId": member})

def test_online(browser):
    context = browser.new_context(viewport={"width": 1440, "height": 900})
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    assert page.goto(ONLINE).status == 200
    expect(page.locator("#viewRoot h1")).to_have_text("오늘")
    state = payload(page)
    assert state["revision"] == 1 and len(state["state"]["memories"]) == 5
    assert shared(page, "unregistered").status == 403
    allowed = shared(page, "f1").json()
    assert len(allowed["memories"]) == 4 and not allowed["health"]
    assert not any(item["share"] == "나만 보기" for item in allowed["memories"])

    select_role(page, "family")
    route(page, "schedule")
    dialog = page.get_by_role("dialog")
    page.get_by_role("button", name="방문 일정 추가").click()
    dialog.locator("[name='title']").fill("서버 연동 가족 방문")
    with page.expect_response(lambda r: r.url.endswith("/api/state") and r.request.method == "PUT" and r.ok):
        dialog.get_by_role("button", name="일정 공유").click()
    visit = next(e for e in payload(page)["state"]["events"] if e["title"] == "서버 연동 가족 방문")
    assert page.request.post(ONLINE + "/api/calendar/approve",
        data={"id": visit["id"], "role": "family", "confirmed": True}).status == 403
    assert page.request.post(ONLINE + "/api/calendar/approve",
        data={"id": visit["id"], "role": "resident", "confirmed": False}).status == 403

    select_role(page, "resident")
    route(page, "schedule")
    visit_row(page, visit["title"]).get_by_role("button", name="방문 일정 확인").click()
    with page.expect_response(lambda r: r.url.endswith("/api/calendar/approve") and r.ok):
        dialog.get_by_role("button", name="등록 승인").click()
    expect(visit_row(page,visit["title"])).to_contain_text("모의 캘린더 등록 완료 · MCP")
    page.screenshot(path=ROOT/"calendar.png")
    saved = page.request.post(ONLINE + "/api/calendar/approve", data={"id": visit["id"], "role": "resident", "confirmed": True}).json()
    repeat = page.request.post(ONLINE + "/api/calendar/approve", data={"id": visit["id"], "role": "resident", "confirmed": True}).json()
    assert saved == repeat and saved["event"]["event_id"] == visit["id"]
    print("PASS server calendar: family creates, resident approves, Mock MCP succeeds, retry idempotent",flush=True)

    route(page, "smart-home")
    light = action(page,"toggle-device","light")
    expect(light).to_be_checked()
    page.once("dialog",lambda dialog: dialog.dismiss())
    light.click()
    expect(light).to_be_checked()
    page.once("dialog",lambda dialog: dialog.accept())
    with page.expect_response(lambda r: r.url.endswith("/api/state") and r.request.method == "PUT" and r.ok):
        light.click()
    expect(light).not_to_be_checked()
    expect(page.get_by_role("row").filter(has_text="거실 조명")).to_contain_text("꺼짐")
    page.screenshot(path=ROOT/"device.png")
    page.reload()
    expect(page.locator("#viewRoot h1")).to_have_text("오늘")
    route(page,"smart-home")
    expect(light).not_to_be_checked()
    print("PASS smart home: cancellation, Mock MCP state change, SQLite state restored on reload",flush=True)

    assert page.request.put(ONLINE+"/api/state",data={"state": state["state"],"revision":0}).status == 409
    route(page, "family")
    with page.expect_response(lambda r: r.url.endswith("/api/state") and r.request.method == "PUT" and r.ok):
        action(page,"revoke-member","f1").click()
    assert shared(page, "f1").status == 403
    independent = browser.new_context()
    another = independent.new_page()
    another.goto(ONLINE)
    expect(another.locator("#viewRoot h1")).to_have_text("오늘")
    assert not any(e["id"] == visit["id"] for e in payload(another)["state"]["events"])
    assert another.request.post(ONLINE + "/api/calendar/approve",
        data={"id":visit["id"],"role":"resident","confirmed":True}).status == 404
    independent.close()
    assert errors==[],errors
    print("PASS family access, withdrawal, stale-write 409 and cross-session isolation",flush=True)
    context.close()

def test_offline(browser):
    page=browser.new_page(viewport={"width":1440,"height":900})
    assert page.goto(OFFLINE).status == 200
    expect(page.locator("#viewRoot h1")).to_have_text("오늘")
    route(page, "schedule")
    row=visit_row(page,"가족 방문")
    row.get_by_role("button",name="방문 일정 확인").click()
    approve=page.get_by_role("dialog").get_by_role("button",name="등록 승인")
    with page.expect_response(lambda r:r.url.endswith("/api/calendar/approve") and r.status==502):
        approve.click()
    expect(page.locator("#toast")).to_contain_text("연결할 수 없습니다")
    expect(approve).to_be_enabled()
    expect(row).to_contain_text("확인 대기")
    expect(row).not_to_contain_text("등록 완료")
    page.screenshot(path=ROOT/"offline.png")
    page.keyboard.press("Escape")
    route(page,"smart-home")
    light=action(page,"toggle-device","light")
    expect(light).to_be_checked()
    page.once("dialog",lambda dialog: dialog.accept())
    with page.expect_response(lambda r:r.url.endswith("/api/home/set") and r.status==502):
        light.click()
    expect(light).to_be_checked()
    print("PASS unavailable mock service: no false success, calendar can retry, device reverted", flush=True)
    page.close()

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get("ONKI_CHROMIUM_PATH"), headless=True)
    test_online(browser)
    test_offline(browser)
    browser.close()
