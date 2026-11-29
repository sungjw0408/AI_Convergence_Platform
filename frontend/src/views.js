import { reservationPicker } from "./reservation-picker.js";
import { profileImage } from "./accounts.js";
import { inquiryPartner } from "./inquiry.js";
import { depositBlock, depositPolicyLabel, listingDeposit, VALUE_PENDING } from "./listing-pricing.js";
import { reservationInputs, chargedDays, lifecyclePanel } from "./rental-lifecycle.js?v=team2-compact-4";
import { comparisonResult } from "./compare.js";
import { inspectionCard } from "./inspection-view.js";
import { photoUrl } from "./photo-store.js";
import { itemGallery } from "./listing-photo-view.js";
import { registrationForm, valuationFields } from "./listing-registration-view.js";
import { newListingDraft } from "./listing-photos.js";
import { faces } from "./capture.js";
import { icon } from "./icons.js?v=rento-home-5-ren";
import { categories, localDay, people, rentalDays, statuses } from "./model.js?v=rento-home-5-ren";

export function escape(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char]);
}

export const won = (value) => new Intl.NumberFormat("ko-KR").format(value) + "원";
export const dates = (start, end) => start === end ? start : `${start} ~ ${end}`;
const empty = (heading, detail) => `<div class="empty"><strong>${heading}</strong><p>${detail}</p></div>`;
const badge = (status) => `<span class="badge" data-status="${status}">${statuses[status]}</span>`;
const button = (text, cls = "primary") => `<button class="button ${cls}" type="submit">${text}</button>`;

export function pageHeader(title, back, symbol) {
  return `<header class="page-header">
    ${back ? `<a class="icon-button" href="${back}" aria-label="뒤로">${icon("back")}</a>` : ""}
    ${symbol ? `<span class="page-section-icon">${icon(symbol)}</span>` : ""}
    <h1>${title}</h1>
  </header>`;
}

function image(item, classes = "", label = "") {
  return photoUrl(item.image)
    ? `<img class="${classes}" src="${escape(photoUrl(item.image))}" alt="${escape(label)}">`
    : `<span class="photo-placeholder ${classes}" aria-label="등록된 사진 없음">${icon("photo")}</span>`;
}

export function listingRows(items, isFavorite, availability, recommendations = new Map(), displayNames = {}, managing = false, profilePhotos = {}) {
  if (!items.length) {
    return empty(
      "조건에 맞는 물품이 없어요",
      "다른 검색어나 대여 날짜로 찾아보세요."
    );
  }

  return items.map((item) => {
    const selected = isFavorite(item.id);
    const status = availability(item);
    const reason = recommendations.get(item.id)?.join(" · ");

    return `
      <article class="listing-with-owner">

        <div class="listing">
          <a class="listing-link" href="#item/${escape(item.id)}">

            ${image(item, "listing-photo", item.title)}

            <div class="listing-info">
              <h3>${escape(item.title)}</h3>

              <p class="location">
                ${escape(item.neighborhood)}
                ${item.distance ? ` · ${escape(item.distance)}` : ""}
              </p>

              ${reason ? `<p class="hint">추천 이유 · ${escape(reason)}</p>` : ""}

              <div class="listing-bottom">
                <strong class="rate">
                  ${won(item.price)} <span>/ 일</span>
                </strong>

                <span class="availability${status === "예약 중" ? " unavailable" : ""}">
                  ${escape(status)}
                </span>
              </div>
            </div>
          </a>

          <button
            class="icon-button favorite${selected ? " selected" : ""}"
            data-action="favorite"
            data-id="${escape(item.id)}"
            aria-pressed="${selected}"
            aria-label="${escape(item.title)} 관심 물품">
            ${icon("heart")}
          </button>
        </div>

        ${managing ? `<div class="listing-management">
          <p class="hint listing-management-period">${item.availableFrom && item.availableTo
            ? `대여 가능 기간 · ${escape(dates(item.availableFrom, item.availableTo))}` : "대여 가능 기간 · 제한 없음"}</p>
          <button class="button secondary" type="button" data-action="edit-listing" data-id="${escape(item.id)}" aria-label="${escape(item.title)} 수정">수정</button>
          <button class="button secondary" type="button" data-action="manage-listing" data-id="${escape(item.id)}" data-visibility="${item.visibility === "private" ? "public" : "private"}"
            aria-label="${escape(item.title)} ${item.visibility === "private" ? "다시 공개" : "비공개"}">${item.visibility === "private" ? "다시 공개" : "비공개"}</button>
          <button class="button secondary" type="button" data-action="manage-listing" data-id="${escape(item.id)}" data-visibility="deleted" aria-label="${escape(item.title)} 삭제">삭제</button>
        </div>` : ""}

      </article>`;
  }).join("");
}

export function home({ area, query, category, date, maxPrice, rows, unread }) {
  const categoryIcons = { "전체": "grid", "공구": "tool", "디지털": "digital", "생활용품": "living", "캠핑·레저": "tent" };
  const filterSummary = [date.start && dates(date.start, date.end), maxPrice !== null && `하루 ${won(maxPrice)} 이하`].filter(Boolean).join(" · ");
  return `
    <div class="home-top">
      <header class="home-header">
        <h1 class="brand" aria-label="렌토 RENTO"><img class="brand-symbol" src="./assets/rento-mascot.png" width="38" height="38" alt=""><span>RENTO</span></h1>
        <div class="header-actions">
          <button type="button" class="area-button" data-action="area" aria-label="동네 변경">${icon("pin")}<span>${escape(area)}</span>${icon("chevronDown")}</button>
          <button type="button" class="icon-button notification" data-action="notices" aria-label="알림">${icon("bell")}${unread ? '<i aria-label="새 알림"></i>' : ""}</button>
        </div>
      </header>
      <section class="mascot-banner" aria-labelledby="home-banner-title">
        <div class="mascot-banner-copy">
          <h2 id="home-banner-title">필요한 물건,<br> 동네에서 빌려요</h2>
          <a class="button primary" href="#new">${icon("plus")}물품 등록</a>
        </div>
        <img class="mascot-banner-image" src="./assets/rento-mascot.png" width="1312" height="1199" alt="렌토 마스코트" fetchpriority="high">
      </section>
      <div class="home-filters">
        <label class="search">${icon("search")}<input id="search" type="search" aria-label="물품 검색" placeholder="어떤 물건을 빌릴까요?" value="${escape(query)}"></label>
        <div class="categories" aria-label="물품 분류">${categories.map((name) =>
          `<button type="button" class="chip" aria-pressed="${name === category}" data-action="category" data-id="${name}">${icon(categoryIcons[name])}<span>${name}</span></button>`).join("")}</div>
      </div>
    </div>
    <div class="home-main">
      <div class="home-shortcuts">
        <button type="button" class="home-shortcut rental-date-button" data-action="filter-dates"><span class="home-shortcut-icon">${icon("calendar")}</span><span class="home-shortcut-copy"><strong>대여 날짜</strong><small>${date.start ? "선택한 기간 변경" : "기간 선택"}</small></span></button>
        <button type="button" class="home-shortcut ai-recommend-card" data-action="recommend"><span class="home-shortcut-icon">${icon("sparkle")}</span><span class="home-shortcut-copy"><strong>AI 추천</strong><small>필요한 물품 찾기</small></span></button>
      </div>
      ${filterSummary ? `<div class="applied-filter">${filterSummary}<button class="icon-button" data-action="clear-filters" aria-label="날짜 및 가격 필터 지우기">${icon("close")}</button></div>` : ""}
      <section aria-labelledby="listing-title">
        <div class="feed-title"><h2 id="listing-title">우리 동네 대여 물품</h2></div>
        <div id="listings" aria-live="polite">${rows}</div>
      </section>
    </div>`;
}

export function rentalEstimate(item, start, end, policy = null, lifecycleMode = false) {
  const deposit = listingDeposit(item, policy);
  if (deposit === null) return depositBlock(item, policy);
  if (!start || !end) return "시작일과 반납일을 선택해 주세요.";
  const days = lifecycleMode ? chargedDays(start, end) : rentalDays(start, end);
  if (!(days >= 1)) return lifecycleMode ? "시작·반납 날짜와 시각을 선택해 주세요." : "시작일과 종료일을 선택해 주세요.";
  const fee = item.price * days;
  return `대여료 ${won(fee)} (${days}일) + 보증금 ${won(deposit)} = ${won(fee + deposit)}`;
}

export function itemPage(item, role, date, selectedPhoto, policy = null, requireValue = false, lifecycleMode = false, profiles = {}) {
  const blocked = depositBlock(item, policy, requireValue);
  const deposit = blocked ? null : listingDeposit(item, policy);
  const owner = item.owner === role;
  let action;
  if (owner && blocked === VALUE_PENDING) {
    action = `<form data-form="listing-valuation" data-id="${escape(item.id)}" class="form-card">
      ${valuationFields({}, policy, escape)}
      <p class="hint">가액을 추가해도 과거 거래에 저장된 금액은 유지돼요.</p>
      <p class="form-error" role="alert" hidden></p>
      ${button("중고 가액 저장")}</form>`;
  } else if (owner || role === "admin") {
    const notice = owner ? "내가 등록한 물품이에요." : "관리자 열람 화면이에요.";
    action = `<p class="notice">${notice}</p>`;
  } else if (blocked) {
    const notice = blocked === VALUE_PENDING ? "공급자가 중고 가액과 근거를 추가하면 대여 조건을 확인할 수 있어요."
      : "보증금 정책이 정해지면 대여를 신청할 수 있어요.";
    action = `<p class="notice">${notice}</p>`;
  } else {
    action = `<form data-form="request" data-id="${escape(item.id)}" class="form-card rental-request">
      <h2>대여 신청</h2>
      ${lifecycleMode ? reservationInputs(date) : reservationPicker(date, { dateOnly: true, showGuide: false })}
      <p id="estimate" class="rental-request-estimate" aria-live="polite">${rentalEstimate(item, date.start, date.end, policy, lifecycleMode)}</p>
      <p class="form-error" role="alert" hidden></p>
      ${button("대여 신청하기")}
      <details class="rental-request-guide">
        <summary>대여료·예약 안내 ${icon("chevronDown")}</summary>
        ${lifecycleMode
          ? `<p>시간은 현재 기기의 시간대를 기준으로 해요.</p>
             <p>대여료는 24시간 단위로 올려 계산해요.</p>
             <p>공급자 승인 후 테스트 결제를 마치면 예약이 확정돼요.</p>`
          : `<p>신청 금액을 거래 내역에 저장해요.</p>
             <p>이 시연 화면에서는 실제 금액을 청구하지 않아요.</p>`}
      </details>
    </form>`;
  }
  return pageHeader("물품 상세", "#home") + `<div class="content">
    ${itemGallery(item, selectedPhoto, escape)}
    ${item.photoReference?.startsWith("https://") ? `<p class="hint"><a href="${escape(item.photoReference)}" target="_blank" rel="noopener noreferrer">참고 사진 출처</a></p>` : ""}
    <section class="detail-info">
      <p class="muted">${escape(item.category)} · ${escape(item.neighborhood)}</p>
      <h2>${escape(item.title)}</h2>
      <p class="detail-rate">${won(item.price)} <span>/ 일</span></p>
      ${item.itemValue ? `<p>공급자가 입력한 현재 중고 가액 · ${won(item.itemValue.amountWon)}</p>` : ""}
      <p>보증금 · ${blocked || won(deposit) + (item.itemValue ? " (거래당 1회)" : " (시연 금액)")}</p>
      ${item.itemValue ? `<p class="hint">${policy ? `${escape(depositPolicyLabel(policy))} · ` : ""}가액 근거 확인 대기</p>` : ""}
      <p>${escape(item.description)}</p>
      ${item.weekends ? '<p class="availability">주말 대여 전용</p>' : ""}
      ${item.availableFrom ? `<p class="availability">대여 가능 기간 · ${dates(item.availableFrom, item.availableTo)}</p>` : ""}
    </section>
        <a class="listing-owner detail-owner"
           href="#person/${encodeURIComponent(item.owner)}">

          <span class="owner-avatar">
            ${profileImage(profiles.profilePhotos?.[item.owner], escape) || icon("user")}
          </span>

          <span class="owner-info">
            <strong>
              ${escape(profiles.displayNames?.[item.owner] || people[item.owner]?.name || "공급자 프로필")}
            </strong>
            <small>프로필 및 거래 후기 보기</small>
          </span>

          <span class="owner-arrow">›</span>
        </a>
    ${action}
  </div>`;
}

export function dateInputs(date = {}, { required = true } = {}) {
  return reservationPicker(date, { dateOnly: true });
}

export function registerPage(role, area, draft = newListingDraft(area), policy = null) {
  const header = draft.step > 0 && role !== "admin"
    ? `<header class="page-header"><button class="icon-button" data-action="listing-prev" aria-label="이전 단계">${icon("back")}</button><h1>물품 등록</h1></header>`
    : pageHeader("물품 등록", "#home");
  return header + `<div class="content registration-content">${role === "admin"
    ? '<p class="notice">일반 계정으로 전환하면 물품을 등록할 수 있어요.</p>'
    : registrationForm(draft, escape, policy)}</div>`;
}

function rentalRow(rental, item, destination = "trade") {
  return `<a class="trade-row" href="#${destination}/${rental.id}">
    ${image(item, "trade-thumbnail")}
    <div><strong>${escape(item.title)}</strong><small>${dates(rental.start, rental.end)}</small>${rental.before || rental.inspection ? `<span class="rental-photo-link">${icon("photo")}상태 사진 확인</span>` : ""}</div>
    ${badge(rental.status)}${icon("right")}
  </a>`;
}

export function rentalsPage(historical, catalog, role, direction) {
  const admin = role === "admin";
  const visible = historical.filter((rental) => admin ? (rental.status === "disputed" || rental.noShow?.status === "reported" || rental.finance?.depositHolds?.length)
    : direction === "out" ? rental.lenderId === role : rental.renterId === role);
  return pageHeader(admin ? "분쟁 검토" : "내 대여", null, "calendar") + `<div class="content rentals-hub">
    ${admin ? "" : `<div class="segments" aria-label="대여 역할">
      <button data-action="direction" data-id="in" aria-pressed="${direction === "in"}">빌리는 물품</button>
      <button data-action="direction" data-id="out" aria-pressed="${direction === "out"}">빌려주는 물품</button>
    </div>`}
    <section class="rentals-hub-list" aria-label="대여 내역">
    <div class="chat-hub-section-title"><h2>대여 내역</h2><span class="chat-hub-count">${visible.length}개</span></div>
    ${visible.length ? visible.map((rental) => rentalRow(rental, catalog(rental.itemId))).join("")
    : `<div class="rentals-hub-empty"><span class="chat-hub-empty-icon">${icon("calendar")}</span>` + empty(admin ? "검토할 분쟁이 없어요" : "아직 거래가 없어요", admin ? "신고가 접수되면 여기에 표시돼요." : "물품을 신청하거나 물품을 등록해 보세요.") + `</div>`}
    </section>
  </div>`;
}

function tradeButton(title, type, cls = "primary") {
  return `<button class="button ${cls}" data-action="trade-action" data-id="${type}">${title}</button>`;
}


import { canReview, chatListed, publicFeedback, unread, visibleChatMessages } from "./community.js";

export function tradePage(rental, item, role, feedback, selectedView, lifecycleMode = false) {
  const owns = role === rental.lenderId;
  const borrows = role === rental.renterId;
  const status = rental.status;
  let actions = "";
  if (status === "pending") actions = owns ? tradeButton("신청 승인", "confirm") + tradeButton("거절", "reject", "secondary")
    : borrows ? tradeButton("신청 철회", "cancel", "secondary") : "";
  else if (status === "payment_pending") actions = (owns || borrows) ? tradeButton("예약 취소", "cancel", "secondary") : "";
  else if (status === "confirmed") actions = (owns ? tradeButton(item.inspectionPlan ? "인도 전 상태 확인" : "대여 전 사진 촬영", "handoff") : "") + tradeButton("예약 취소", "cancel", "secondary");
  else if (status === "handover") actions = (owns ? tradeButton("인도 사진·상태 수정", "handoff-update", "secondary") : "") + (borrows ? tradeButton("물품·구성품 수령 확인", "receive") : "") + ((owns || borrows) ? tradeButton("인도 전 예약 취소", "cancel", "secondary") : "");
  else if (status === "active" && borrows) actions = tradeButton("반납 사진 촬영", "return");
  else if (status === "checking" && borrows) actions = `<button class="button secondary" data-action="trade-action" data-id="reshoot" ${feedback?.busy ? "disabled" : ""}>반납 사진 다시 촬영</button>`;
  else if (status === "checking" && owns) actions = tradeButton("반납 확인 · 거래 완료", "complete") + tradeButton("손상·누락 신고", "dispute", "secondary");
  else if (status === "disputed" && role === "admin") actions = tradeButton("검토 후 반납 확인으로 돌리기", "resolve");
  else if (canReview(rental, role)) actions = tradeButton("별점·후기 작성", "review");

  return pageHeader("대여 상세", "#rentals") + `<div class="content stack">
    <section class="trade-overview">
      ${image(item, "trade-thumbnail")}
      <div><h2>${escape(item.title)}</h2><p class="muted">${dates(rental.start, rental.end)}</p>
        <p>신청 대여료 ${won(rental.total)} · 보증금 ${won(rental.deposit ?? 0)}</p>
        ${rental.itemValue ? `<p class="muted">거래 당시 가액 ${won(rental.itemValue.amountWon)}${rental.depositPolicy ? ` · 정책 ${escape(rental.depositPolicy.version)}` : ""}</p>` : ""}
        <strong>신청 당시 합계 ${won(rental.total + (rental.deposit ?? 0))}</strong></div>
      ${badge(status)}
    </section>
    ${status === "active" && owns ? '<p class="notice">대여자의 반납 요청을 기다리고 있어요.</p>' : ""}
    ${status === "handover" && owns ? '<p class="notice">대여자의 수령 확인을 기다리고 있어요.</p>' : ""}
    ${status === "checking" && borrows ? '<p class="notice">공급자가 반납 상태를 확인하면 거래가 완료돼요.</p>' : ""}
    ${(owns || borrows) && ["confirmed", "handover", "active", "checking", "disputed", "complete"].includes(status)
      ? `<a class="button secondary" href="#chat/${rental.id}">${icon("chat")}거래 채팅</a>` : ""}
    ${lifecyclePanel(rental, role, escape, won)}
    ${inspectionCard(rental, item, feedback, selectedView, escape)}
    ${rental.dispute ? `<section class="notice"><strong>분쟁 기록</strong><p>${escape(rental.dispute)}</p>${rental.resolution ? `<p>검토 의견 · ${escape(rental.resolution)}</p>` : ""}</section>` : ""}
    ${Object.entries(publicFeedback(rental)).map(([side, review]) => `<section class="notice"><strong>${side === "renter" ? "대여자" : "공급자"}가 남긴 후기 · ${review.rating}점</strong><p>${escape(review.text)}</p></section>`).join("")}
    ${status === "complete" && rental.completedAt && !Object.keys(publicFeedback(rental)).length ? '<p class="hint">후기는 양쪽 작성 또는 거래 완료 7일 후 공개돼요.</p>' : ""}
    ${lifecycleMode && rental.lifecycleVersion !== 1 && status !== "complete"
      ? '<p class="notice">이 날짜 전용 거래는 거래 내역에서 확인할 수 있어요. 새로 신청하면 테스트 결제와 자동 반납 흐름을 이용할 수 있어요.</p>'
      : actions ? `<div class="action-row">${actions}</div>` : ""}
  </div>`;
}

function chatProfile(id, profiles, fallback = "채팅 상대") {
  return { id, name: profiles.displayNames?.[id] || people[id]?.name || fallback, photo: profiles.profilePhotos?.[id] };
}

function rentalChatProfile(rental, role, profiles) {
  const renter = role === rental.renterId;
  return chatProfile(renter ? rental.lenderId : rental.renterId, profiles, renter ? "공급자 프로필" : "대여자 프로필");
}

function chatAvatar(profile) {
  return `<span class="avatar">${profileImage(profile.photo, escape) || icon("user")}</span>`;
}

function chatThreadHeader(profile) {
  const name = escape(profile.name);
  return `<header class="page-header">
    <a class="icon-button" href="#chat" aria-label="뒤로">${icon("back")}</a>
    <a class="chat-thread-profile" href="#person/${encodeURIComponent(profile.id)}" aria-label="${name} 프로필 보기">
      ${chatAvatar(profile)}
      <h1>${name}</h1>
      ${icon("right")}
    </a>
  </header>`;
}
const chatDay = new Intl.DateTimeFormat("ko-KR", { month: "long", day: "numeric", weekday: "short" });
const chatClock = new Intl.DateTimeFormat("ko-KR", { hour: "numeric", minute: "2-digit" });
const messageDate = (message) => Number.isFinite(message?.sentAt)
  && Number.isFinite(new Date(message.sentAt).getTime()) ? new Date(message.sentAt) : null;

export function chatPage(rentals, catalog, role, threads, canChat, inquiries = [], profiles = {}, deleted = {}) {
  const conversations = [
    ...rentals
      .filter(r => (r.renterId === role || r.lenderId === role) && canChat(r))
      .map(r => ({
        id: r.id,
        rental: r,
        last: threads[r.id]?.at(-1),
        createdAt: r.createdAt ?? 0
      })),
    ...inquiries
      .filter(room => room.participants.includes(role))
      .map(room => ({
        id: room.id,
        room,
        last: threads[room.id]?.at(-1),
        createdAt: room.createdAt ?? 0
      }))
  ].filter(({id}) => chatListed(threads[id], deleted, id))
    .sort((a, b) => (b.last?.sentAt ?? b.createdAt) - (a.last?.sentAt ?? a.createdAt));

  return `<div class="chat-hub">
    <div class="chat-hub-overview">
    ${pageHeader("채팅", null, "chat")}
      <section class="content chat-hub-conversations" aria-labelledby="chat-hub-heading">
      <div class="chat-hub-section-title"><h2 id="chat-hub-heading">거래 대화</h2><span class="chat-hub-count">${conversations.length}개</span></div>
      <div class="chat-list ${conversations.length ? 'has-conversations' : 'is-empty'}">
      ${conversations.length
        ? conversations.map(({id, rental, room, last}) => {
          const item = rental ? catalog(rental.itemId) : null;

          const partner = room
            ? chatProfile(inquiryPartner(room, role), profiles)
            : rentalChatProfile(rental, role, profiles);
          const count = unread(visibleChatMessages(threads[id], deleted[id]), role);
          const time = messageDate(last);

          return `
            <div class="conversation-entry swipe-row" data-swipe-row>
              <a class="conversation-row swipe-content" href="#chat/${escape(id)}" data-swipe-content aria-keyshortcuts="ArrowLeft">
                ${chatAvatar(partner)}

                <div class="conversation-summary">
                  <div class="conversation-heading">
                    <strong>${escape(partner.name)}</strong>

                    ${rental
                      ? badge(rental.status)
                      : '<span class="availability">문의 채팅</span>'}

                    ${count
                      ? `<b class="room-unread" aria-label="안 읽은 메시지 ${count}개">${count > 99 ? "99+" : count}</b>`
                      : ""}
                  </div>

                  <p>${item ? escape(item.title) : "대여 전 문의"}</p>

                  <p>${last
                    ? (last.sender === role ? "나: " : "") + escape(last.text)
                    : "아직 메시지가 없어요."}</p>

                  <small>
                    ${rental ? dates(rental.start, rental.end) : ""}
                    ${time
                      ? `<time datetime="${time.toISOString()}">
                          ${localDay(time) === localDay()
                            ? chatClock.format(time)
                            : chatDay.format(time)}
                         </time>`
                      : ""}
                  </small>
                </div>

                ${item ? image(item, "chat-thumbnail", item.title) : ""}
              </a>
              <button class="swipe-delete" type="button" data-swipe-action data-action="delete-chat" data-id="${escape(id)}"
                  aria-label="${escape(partner.name)} · ${escape(item?.title ?? "문의 채팅")} 삭제">
                ${icon("trash")}<span>삭제</span>
              </button>
            </div>`;
        }).join("")
        : `<div class="chat-hub-empty">
             <span class="chat-hub-empty-icon">${icon("chat")}</span>
             <h3>아직 대화가 없어요</h3>
             <p>물품이 궁금할 땐 문의하고,<br>예약 후에는 만날 시간과 장소를 정해요.</p>
           </div>`}
      </div>
      </section>
    </div>
      <section class="chat-hub-guide" aria-labelledby="chat-guide-heading">
        <h2 id="chat-guide-heading">대화 가이드</h2>
        <ul>
          <li>예약 후 만날 시간과 장소를 함께 정해요.</li>
          <li>물품 상태와 구성품, 사용 방법을 미리 확인해요.</li>
        </ul>
      </section>
    </div>`;
}

export function inquiryPage(room, messages, role, profiles = {}) {
  const profile = chatProfile(inquiryPartner(room, role), profiles);
  const partner = escape(profile.name);

  let lastDay = null;

  const bubbles = messages.map((message, index) => {
    const time = messageDate(message);
    const day = time ? localDay(time) : null;

    const divider = day && day !== lastDay
      ? `<div class="chat-day">
           <time datetime="${day}">${chatDay.format(time)}</time>
         </div>`
      : "";

    lastDay = day;

    const mine = message.sender === role;

    return divider + `
      <div class="message${mine ? " outgoing" : ""}"
           data-message-index="${index}">
        <small>${mine ? "나" : partner}</small>
        <p>${escape(message.text)}</p>

        ${time ? `
          <time class="message-time" datetime="${time.toISOString()}">
            ${chatClock.format(time)}
          </time>` : ""}
      </div>`;
  }).join("");

  return chatThreadHeader(profile) + `
    <div class="content stack conversation-content">
      <div class="messages chat-history"
           role="log"
           aria-label="대화 내역"
           tabindex="0">

        ${bubbles || empty(
          "첫 메시지를 보내보세요",
          "예약 전에 궁금한 점을 물어보세요."
        )}
      </div>

      <form class="compose"
            data-form="inquiry-message"
            data-id="${escape(room.id)}">

        <input name="message"
               maxlength="350"
               aria-label="메시지"
               placeholder="메시지를 입력하세요"
               autocomplete="off"
               required>

        <button type="submit"
                class="button primary chat-send"
                aria-label="메시지 전송">

          <svg width="24"
               height="24"
               viewBox="0 0 24 24"
               fill="none"
               stroke="currentColor"
               stroke-width="2.5"
               stroke-linecap="round"
               stroke-linejoin="round">
            <path d="M12 19V5M5 12l7-7 7 7"/>
          </svg>

        </button>
      </form>
    </div>`;
}

export function conversationPage(rental, item, messages, role, profiles = {}) {
  const profile = rentalChatProfile(rental, role, profiles);
  const partner = escape(profile.name);
  let lastDay = null;

  const bubbles = messages.map((message, index) => {
    const time = messageDate(message);
    const day = time ? localDay(time) : null;

    const divider = day && day !== lastDay
      ? `<div class="chat-day">
          <time datetime="${day}">${chatDay.format(time)}</time>
        </div>`
      : "";

    lastDay = day;
    const mine = message.sender === role;

    return divider + `
      <div class="message${mine ? " outgoing" : ""}" data-message-index="${index}">
        <small>${mine ? "나" : partner}</small>
        <p>${escape(message.text)}</p>
        ${time ? `
          <time class="message-time" datetime="${time.toISOString()}">
            ${chatClock.format(time)}
          </time>` : ""}
      </div>`;
  }).join("");

  return chatThreadHeader(profile) + `
    <div class="content stack conversation-content">

      <a class="conversation-item" href="#trade/${escape(rental.id)}">
        ${image(item, "trade-thumbnail", item.title)}
        <div>
          <strong>${escape(item.title)}</strong>
          <p>${won(item.price)} <span>/ 일</span></p>
        </div>
        ${icon("right")}
      </a>

      <div class="messages chat-history"
           role="log"
           aria-label="대화 내역"
           tabindex="0">
        ${bubbles || empty("첫 메시지를 보내보세요", "거래에 관해 궁금한 점을 물어보세요.")}
      </div>

      <form class="compose"
            data-form="message"
            data-id="${escape(rental.id)}">

        <input name="message"
               maxlength="350"
               aria-label="메시지"
               placeholder="메시지를 입력하세요"
               autocomplete="off"
               required>

        <button type="submit"
                class="button primary chat-send"
                aria-label="메시지 전송">

          <svg width="24"
               height="24"
               viewBox="0 0 24 24"
               fill="none"
               stroke="currentColor"
               stroke-width="2.5"
               stroke-linecap="round"
               stroke-linejoin="round">
            <path d="M12 19V5M5 12l7-7 7 7"/>
          </svg>

        </button>
      </form>
    </div>`;
}

export function profilePage(role, savedCount, listingCount, account = null, profile = {}) {
  const displayName = profile.displayName ?? account?.displayName;
  return pageHeader("내 정보", null, "user") + `<div class="content stack profile-content profile-hub">
    <div class="profile">
      <div class="avatar">${profileImage(profile.photo, escape) || icon("user")}</div>
      <div><h2>${account ? escape(displayName ? displayName + "님" : "내 계정") : people[role].name + "님"}</h2>
      <p class="muted">${account ? escape(account.email) : escape(people[role].neighborhood + " · 테스트 계정")}</p>
      ${account && profile.area ? `<p class="muted">거주 지역 · ${escape(profile.area)}</p>` : ""}</div>
    </div>
    ${account ? '<button class="button secondary" type="button" data-action="edit-profile">프로필 수정</button>' : ""}
    <div class="profile-stats"><a href="#saved"><strong>${savedCount}</strong><span>관심 물품</span></a><a href="#my-listings"><strong>${listingCount}</strong><span>등록한 물품</span></a><a href="#rentals">${icon("calendar")}<span>대여 내역</span></a></div>
    <section class="profile-section"><h2>나의 활동</h2><div class="menu-list">
      <a href="#rentals">${icon("calendar")}대여 내역${icon("right")}</a>
      <a href="#saved">${icon("heart")}관심 물품<span>${savedCount}개</span>${icon("right")}</a>
      <a href="#my-listings">${icon("photo")}내가 올린 물품<span>${listingCount}개</span>${icon("right")}</a>
      <a href="#membership">${icon("sparkle")}구독 혜택${icon("right")}</a>
      <button type="button" data-action="view-reputation">${icon("star")}거래 후기${icon("right")}</button>
    </div></section>
    ${account ? `<form class="profile-section" data-form="logout">
      <button class="button secondary" type="submit">로그아웃</button>
      <p class="form-error" role="alert" hidden></p>
    </form>` : `<section class="stack compact profile-section demo-settings">
      <h2>테스트 계정 전환</h2>
      <div class="segments">${Object.entries(people).map(([id, person]) => `
        <button data-action="role" data-id="${id}" aria-pressed="${role === id}">${id === "admin" ? "관리자 시연" : person.name}</button>`).join("")}</div>
    </section>`}
  </div>`;
}

export function reputationPanel(stats) {
  const { completed, reviews } = stats;
  const average = reviews.length ? (reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(1) : "평가 전";
  return `<div class="reputation-panel">
    <dl class="reputation-summary">
      <div class="reputation-average"><dt>평균 별점</dt><dd>${icon("star")}${average}</dd></div>
      <div><dt>후기</dt><dd>${reviews.length}개</dd></div>
      <div><dt>완료 거래</dt><dd>${completed}건</dd></div>
    </dl>
    <section class="reputation-reviews" aria-labelledby="received-reviews-title">
      <h3 id="received-reviews-title">거래 후기</h3>
      ${reviews.length ? `<ul>${reviews.map(({rating, text}) => `<li>
        <span class="reputation-stars" aria-label="별점 ${rating}점" role="img">${"★".repeat(rating)}${"☆".repeat(5 - rating)}</span>
        <p>${escape(text)}</p>
      </li>`).join("")}</ul>` : '<p class="reputation-empty">아직 받은 거래 후기가 없어요.</p>'}
    </section>
  </div>`;
}

export function reviewForm(rental, item, role, profiles) {
  const partner = rentalChatProfile(rental, role, profiles);
  return `<form data-form="review" data-id="${escape(rental.id)}" class="form-card plain review-form">
    <div class="review-context">
      ${image(item ?? {}, "review-context-photo")}
      <div><strong>${escape(item?.title || "대여 물품")}</strong><small>${escape(partner.name)} · 거래 완료</small></div>
    </div>
    <fieldset class="review-rating">
      <legend>이번 거래는 어땠나요?</legend>
      <div class="review-rating-options">${[1, 2, 3, 4, 5].map(value => `<label>
        <input type="radio" name="rating" value="${value}" aria-label="${value}점" required><span aria-hidden="true">★</span>
      </label>`).join("")}</div>
      <p class="review-rating-caption" aria-live="polite">별점을 선택해 주세요.</p>
    </fieldset>
    <label>후기<textarea name="note" maxlength="500" rows="3" placeholder="거래하면서 느낀 점을 남겨주세요." required></textarea></label>
    <p class="review-privacy">${icon("lock")}후기는 양쪽이 작성하거나 거래 완료 7일 후 공개돼요.</p>
    <p class="form-error" role="alert" hidden></p>
    <button class="button primary" type="submit">후기 등록</button>
  </form>`;
}

export function comparePage(demo) {
  return pageHeader("개발용 사진 비교", "#rentals") + `<div class="content stack">
    <a class="button secondary" href="#dev/photo-evaluation">사진 비교 평가 열기</a>
    <form class="form-card plain" data-form="compare-demo">
      <label>비교할 사진<select name="source" ${demo.busy ? "disabled" : ""}>
        <option value="sample" ${demo.custom ? "" : "selected"}>빔프로젝터 예시</option>
        <option value="camera" ${demo.source === "camera" ? "selected" : ""}>앱 카메라로 촬영</option>
        <option value="custom" ${demo.custom && demo.source !== "camera" ? "selected" : ""}>내 사진 두 장 (평가용)</option>
      </select></label>
      ${demo.source === "camera" ? `<label>촬영 면<select name="face" ${demo.busy || demo.before ? "disabled" : ""}>${faces.map((face) => `<option ${face === demo.face ? "selected" : ""}>${face}</option>`).join("")}</select></label>
        <p class="hint">인도·반납 사진은 같은 촬영 면으로 연결돼요. 다른 면은 인도 사진부터 다시 촬영해 주세요.</p>` : ""}
      <div class="comparison">${["before","after"].map((key, i) => `<figure>
        ${image({ image: demo[key] }, "", i ? "반납 사진" : "인도 사진")}
        <figcaption>${i ? "반납 후" : "대여 전"}</figcaption>
        ${demo.source === "camera" ? `<button type="button" class="button secondary" data-action="capture-demo" data-id="${key}" ${demo.busy || (i && !demo.before) ? "disabled" : ""}>${demo[key] ? "다시 촬영" : "촬영하기"}</button>`
          : demo.custom ? `<input type="file" accept="image/*" data-compare-file="${key}" aria-label="${i ? "반납 후" : "대여 전"} 사진 선택" ${demo.busy ? "disabled" : ""}>` : ""}
      </figure>`).join("")}</div>
      <p class="hint">같은 물품의 같은 면을 비슷한 거리와 조명에서 찍어 주세요.</p>
      <details><summary>비교 방식 설정</summary><label>방식<select name="method" ${demo.busy ? "disabled" : ""}><option value="lpips" ${demo.method === "pixel" ? "" : "selected"}>LPIPS</option><option value="pixel" ${demo.method === "pixel" ? "selected" : ""}>픽셀 차이 (기준선)</option></select></label>
        <label>실행 범위<select name="mode" ${demo.busy ? "disabled" : ""}><option value="pipeline" ${demo.mode === "model-only" ? "" : "selected"}>품질 검사 → 정렬 → 비교</option><option value="model-only" ${demo.mode === "model-only" ? "selected" : ""}>정렬된 사진의 비교만</option></select></label></details>
      <button class="button primary" type="submit" ${demo.busy || !demo.before || !demo.after ? "disabled" : ""}>
        ${demo.busy ? "두 사진 비교 중…" : "변화 위치 찾기"}</button>
    </form>
    <div aria-live="polite">${demo.error ? `<p class="notice">${escape(demo.error)}</p>` : ""}
      ${comparisonResult(demo.result, demo.after, escape)}</div>
  </div>`;
}

export function membershipPage() {
  const benefits = [
    ["photo", "월간 게시글 홍보권", "등록한 물품의 홍보를 신청할 수 있어요. 노출 방식은 추후 확정돼요."],

    ["pin", "반납 픽업", "대여 중인 거래의 반납 픽업을 신청할 수 있어요. 운영 범위와 비용은 추후 확정돼요."],
  ];
  return pageHeader("구독 혜택", "#profile") + `<div class="content stack">
    ${benefits.map(([symbol, heading, detail]) => `<article class="benefit">${icon(symbol)}<div><h2>${heading}</h2><p>${detail}</p></div></article>`).join("")}
    <p class="notice">구독료·홍보 횟수·픽업 가능 지역은 추후 확정돼요.</p>
  </div>`;
}

export function noticeList(notices) {
  if (!notices.length) return `<div class="notice-empty">
    <span class="notice-symbol">${icon("bell")}</span><p>받은 알림이 없어요.</p>
  </div>`;
  return `<div class="notice-list">${notices.map(notice => {
    const date = Number.isFinite(notice.createdAt) ? new Date(notice.createdAt) : null;
    const time = date && Number.isFinite(date.getTime())
      ? `<time datetime="${date.toISOString()}">${localDay(date) === localDay() ? chatClock.format(date) : chatDay.format(date)}</time>`
      : "";
    return `<div class="notice-entry swipe-row" data-swipe-row>
      <a class="notice-link swipe-content" href="#trade/${escape(notice.rentalId)}" data-swipe-content aria-keyshortcuts="ArrowLeft"
          data-action="notice-open" data-id="${escape(notice.id)}">
        <span class="notice-symbol">${icon("bell")}</span>
        <span class="notice-copy"><span>${escape(notice.message)}</span>${time}</span>
        ${notice.read ? "" : '<span class="notice-unread" aria-label="새 알림"></span>'}
        ${icon("right")}
      </a>
      <button class="swipe-delete" type="button" data-swipe-action data-action="notice-delete" data-id="${escape(notice.id)}"
          aria-label="${escape(notice.message)} 알림 삭제">${icon("trash")}<span>삭제</span></button>
    </div>`;
  }).join("")}</div>`;
}

export function modal(title, content, actions = "") {
  const close = `<button class="icon-button" type="button" data-action="close" aria-label="닫기">${icon("close")}</button>`;
  return `<header class="dialog-header">
    <h2 id="dialog-title">${title}</h2>
    ${actions ? `<div class="dialog-header-actions">${actions}${close}</div>` : close}
  </header>${content}`;
}

export function missingPage() {
  return pageHeader("화면을 열 수 없어요", "#home") + `<div class="content">${empty("찾을 수 없는 화면이에요", "홈에서 다시 시작해 주세요.")}</div>`;
}


export function aiRoomPage(session, itemById) {
  const suggestions = [
    "주말에 집에서 영화 보고 싶어요",
    "가구 조립에 쓸 공구가 필요해요",
    "하루 5천 원 이하로 추천해 주세요"
  ];

  const bubbles = session.messages.map(message => {
    const mine = message.role === "user";
    const cards = (message.itemIds ?? []).map(id => ({ id, reason: "" })).concat(message.references ?? [])
      .map(({ id, reason }) => ({ item: itemById(id), reason }))
      .filter(({ item }) => item);

    return `
      <article class="message${mine ? " outgoing" : ""}">
        <small>${mine ? "나" : message.source === "catalog" ? "렌토 목록 추천" : "렌토 AI"}</small>
        <p>${escape(message.text)}</p>

        ${cards.length ? `
          <div class="ai-room-items">
            ${cards.map(({ item, reason }) => `
              <a class="ai-room-item"
                 href="#item/${escape(item.id)}">

                ${image(item, "trade-thumbnail", item.title)}

                <div>
                  <strong>${escape(item.title)}</strong>
                  <p>${won(item.price)} / 일</p>
                  <small>${escape(item.neighborhood)}${reason ? ` · ${escape(reason)}` : ""}</small>
                </div>

                ${icon("right")}
              </a>
            `).join("")}
          </div>
        ` : ""}
      </article>
    `;
  }).join("");

  return pageHeader("AI에게 물어보기", "#home") + `
    <div class="content stack conversation-content ai-room">

      <div class="ai-room-intro">
        <span class="ai-room-avatar">
          ${icon("sparkle")}
        </span>

        <div>
          <strong>렌토 AI</strong>
          <p>나에게 맞는 물품 찾기</p>
        </div>

        <button type="button"
                class="ai-new-button"
                data-action="ai-new"
                aria-label="새 대화"
                ${session.busy ? "disabled" : ""}>
          ${icon("plus")}
        </button>
      </div>

      <div class="messages chat-history ai-room-history"
           role="log"
           aria-label="AI와의 대화"
           tabindex="0">

        ${bubbles || `
          <article class="message">
            <small>렌토 AI</small>
            <p>안녕하세요! 어떤 물품을 찾고 계세요? 용도와 예산을 알려주시면 필요한 물품을 추천해 드릴게요.</p>
          </article>
        `}

        ${session.busy ? `
          <article class="message outgoing">
            <small>나</small>
            <p>${escape(session.pending)}</p>
          </article>

          <div class="ai-typing" role="status"
               aria-label="AI 답변 준비 중">
            <span></span>
            <span></span>
            <span></span>
          </div>
        ` : ""}
      </div>

      ${!session.messages.length && !session.busy ? `
        <div class="ai-room-examples">
          ${suggestions.map(text => `
            <button type="button"
                    data-action="ai-example"
                    data-text="${escape(text)}">
              ${escape(text)}
            </button>
          `).join("")}
        </div>
      ` : ""}

      ${session.error ? `
        <div class="ai-room-error" role="alert">
          <p>${escape(session.error)}</p>
          <button type="button"
                  class="button secondary"
                  data-action="ai-retry">
            다시 보내기
          </button>
        </div>
      ` : ""}

      <form id="ai-compose"
            class="compose ai-room-compose"
            data-form="ai-room">

        <p class="form-error" role="alert" hidden></p>

        <label class="sr-only" for="ai-question">
          AI에게 보낼 질문
        </label>

        <textarea id="ai-question"
                  name="question"
                  rows="1"
                  enterkeyhint="send"
                  maxlength="500"
                  placeholder="어떤 물품이 필요하신가요?"
                  required
                  ${session.busy ? "disabled" : ""}>${escape(session.draft)}</textarea>

        <button type="submit"
                class="chat-send-button"
                aria-label="메시지 보내기"
                ${session.busy ? "disabled" : ""}>
          <svg width="22" height="22"
               viewBox="0 0 24 24"
               fill="none"
               stroke="currentColor"
               stroke-width="2.2"
               stroke-linecap="round"
               stroke-linejoin="round"
               aria-hidden="true">
            <path d="M12 19V5"/>
            <path d="m5 12 7-7 7 7"/>
          </svg>
        </button>

      </form>
    </div>
  `;
}
