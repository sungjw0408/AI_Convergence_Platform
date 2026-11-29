import { findAvailability, localDay, publicListing } from "./model.js?v=rento-home-5-ren";
import { depositBlock } from "./listing-pricing.js";

const normalize = (value) => String(value ?? "").normalize("NFC").toLowerCase().trim();

export function rankListings({ items, rentals, availability = rentals, uid, area, isFavorite, filters, policy,
  requireValue = false, today = localDay(), includeUnavailable = false }) {
  const terms = normalize(filters.query).split(/\s+/).filter(Boolean);
  const byId = new Map(items.map((item) => [item.id, item]));
  const categories = new Map();
  for (const item of items) {
    if (isFavorite(item.id)) categories.set(item.category, (categories.get(item.category) ?? 0) + 1);
  }
  for (const rental of rentals) {
    const category = byId.get(rental.itemId)?.category;
    if (category && rental.renterId === uid && rental.status === "complete") {
      categories.set(category, (categories.get(category) ?? 0) + 1);
    }
  }
  const first = filters.date?.start || today;
  const last = filters.date?.end || first;
  const rows = [];
  for (const item of items) {
    if (!publicListing(item)) continue;
    const title = normalize(item.title);
    const searchable = [title, item.category, item.neighborhood, item.description].map(normalize).join(" ");
    if ((filters.category && filters.category !== "전체" && item.category !== filters.category)
        || (filters.maxPrice != null && item.price > filters.maxPrice)
        || !terms.every((term) => searchable.includes(term))) continue;
    const block = item.owner === uid ? "내 등록 물품 · 대여 불가"
      : uid === "admin" ? "관리자 열람"
        : depositBlock(item, policy, requireValue) || findAvailability(item, first, last, availability, undefined, today);
    if (filters.date?.start && block && !includeUnavailable) continue;
    const reasons = [];
    let score = 0;
    if (terms.length && terms.every((term) => title.includes(term))) { score += 40; reasons.push("물품명 검색 일치"); }
    if (item.neighborhood === area) { score += 20; reasons.push("내 동네"); }
    if (isFavorite(item.id)) { score += 12; reasons.push("관심 물품"); }
    const affinity = Math.min(categories.get(item.category) ?? 0, 3);
    if (affinity) { score += 5 * affinity; reasons.push("관심·대여 이력과 같은 분류"); }
    rows.push({ item, score, reasons, available: !block, block });
  }
  return rows.sort((a, b) => Number(b.available) - Number(a.available) || b.score - a.score
    || a.item.price - b.item.price || (a.item.id < b.item.id ? -1 : a.item.id === b.item.id ? 0 : 1));
}

const purposes = [
  [/영화|홈\s*시네마|프로젝터|시네빔|projector/, /프로젝터|시네빔|projector/],
  [/사다리/, /사다리/],
  [/가구\s*조립|드릴|나사|임팩트/, /드릴|드라이버|임팩트/],
  [/캠핑|야영|텐트/, /캠핑|야영|텐트/],
];
const koreanDigits = " 일 이 삼 사 오 육 칠 팔 구".trim().split(" ");
const amountNumber = (word = "1") => koreanDigits.includes(word)
  ? koreanDigits.indexOf(word) + 1 : Number(word.replaceAll(",", ""));

function requestedBudget(text) {
  const amount = text.match(/(?:(\d[\d,]*|[일이삼사오육칠팔구])?\s*만(?:\s*(\d+|[일이삼사오육칠팔구])?\s*천)?|(\d[\d,]*|[일이삼사오육칠팔구])?\s*천|(\d[\d,]*))\s*원\s*(이하|이내|미만|까지)?/);
  if (!amount) return null;
  const [phrase, tenThousands, afterTenThousands, thousands, won, limit] = amount;
  const following = text.slice(amount.index + phrase.length);
  if (!limit && (!/예산|하루|일일/.test(text) && !/^(으로|정도)/.test(following)
      || /^(이상|초과|넘)/.test(following))) return null;
  const number = phrase.slice(0, phrase.indexOf("원"));
  const value = won ? amountNumber(won)
    : number.includes("만") ? 10_000 * amountNumber(tenThousands) + (number.includes("천") ? 1000 * amountNumber(afterTenThousands) : 0)
      : 1000 * amountNumber(thousands);
  if (!Number.isSafeInteger(value)) return null;
  return { maximum: value - Number(limit === "미만"), label: `하루 ${value.toLocaleString("ko-KR")}원 ${limit === "미만" ? "미만" : "이하"}` };
}

function requestedDates(text, today) {
  const [start, end = start] = text.match(/\d{4}-\d{2}-\d{2}/g) ?? [];
  if (start) return { start, end };

  const current = new Date(today + "T00:00:00Z");
  const after = (days) => new Date(current.getTime() + days * 86_400_000).toISOString().slice(0, 10);
  if (/주말/.test(text)) {
    const weekday = current.getUTCDay();
    const saturday = (6 - weekday + 7) % 7 + Number(/다음\s*주말/.test(text) && weekday !== 0) * 7;
    return { start: after(saturday), end: after(saturday + 1) };
  }
  if (/오늘|내일|모레/.test(text)) {
    const day = after(text.includes("모레") ? 2 : text.includes("내일") ? 1 : 0);
    return { start: day, end: day };
  }
  return undefined;
}

function prioritizeQuestion(rows, question) {
  const terms = new Set((question.match(/[가-힣a-z0-9_-]{2,}/g) ?? [])
    .map((term) => term.replace(/(으로|에서|까지|에게|을|를|은|는|이|가|도)$/, ""))
    .filter((term) => term.length >= 2));
  if (!terms.size) return rows;
  return rows.map((row) => {
    const title = normalize(row.item.title);
    const details = normalize([row.item.category, row.item.description].join(" "));
    let relevance = 0;
    for (const term of terms) {
      if (title.includes(term)) relevance += 3;
      else if (details.includes(term)) relevance += 1;
    }
    return { row, relevance };
  }).sort((a, b) => b.relevance - a.relevance).map(({ row }) => row);
}

export function assistantListingAnswer(context, question) {
  const text = normalize(question);
  const budget = requestedBudget(text);
  const purpose = purposes.find(([terms]) => terms.test(text))?.[1];
  if ((!budget && !purpose) || /제외|빼고|말고|필요\s*없|원\s*(?:이상|초과)|\d+\s*월\s*\d+\s*일/.test(text)) return null;

  const date = requestedDates(text, context.today ?? localDay()) ?? context.filters.date;
  const filters = { ...context.filters, query: "", category: "전체", date,
    maxPrice: budget?.maximum ?? context.filters.maxPrice };
  const catalog = rankListings({ ...context, filters, includeUnavailable: true })
    .filter(({ item }) => !purpose || purpose.test(normalize(item.title + " " + item.category)));
  const rows = prioritizeQuestion(catalog, text);
  const items = rows.filter(({ available }) => available).slice(0, 3).map(({ item }) => ({ id: item.id }));
  const references = rows.filter(({ available }) => !available).slice(0, 6)
    .map(({ item, block }) => ({ id: item.id, reason: block }));
  const criteria = [budget?.label, date?.start && (date.end && date.end !== date.start ? `${date.start}~${date.end}` : date.start)]
    .filter(Boolean).join(" · ");
  const reply = items.length
    ? `대여 가능한 물품 ${items.length}개를 찾았어요.${references.length ? " 바로 대여할 수 없는 물품은 이유를 표시했어요." : ""}`
    : references.length ? "조건에 맞는 등록 물품이 있어요. 대여할 수 없는 이유를 카드에 표시했어요."
      : "조건에 맞는 등록 물품을 찾지 못했어요.";
  return { items, references, answer: { text: [criteria, reply].filter(Boolean).join("\n"),
    item_ids: items.map(({ id }) => id), model: "catalog" } };
}

// Shared candidate contract for the AI chat owner. The AI receives no user histories.
export function recommendationCandidates(context, question = "") {
  const rows = rankListings(context).filter((row) => row.available);
  return prioritizeQuestion(rows, normalize(question)).slice(0, 12).map(({ item, score, reasons }) => ({
    id: item.id, title: item.title, category: item.category, neighborhood: item.neighborhood,
    price: item.price, description: (item.description ?? "").slice(0, 180),
    availability: context.filters.date?.start
      ? `${context.filters.date.start}~${context.filters.date.end || context.filters.date.start} 대여 가능` : "오늘 대여 가능",
    score, reasons,
  }));
}
