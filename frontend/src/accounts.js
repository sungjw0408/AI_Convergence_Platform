import { neighborhoods } from "./model.js?v=rento-home-5-ren";
import { icon } from "./icons.js?v=rento-home-5-ren";

const profilePhotoTypes = ["image/jpeg", "image/png", "image/webp"];
const profilePhotoAccept = profilePhotoTypes.join(",");
const profilePhotoHint = "JPG, PNG, WEBP · 12MB 이하";

export function profileImage(photo, escape) {
  return photo?.startsWith("data:image/jpeg;base64,")
    ? `<img class="profile-image" src="${escape(photo)}" alt="">` : "";
}

function profileIdentityFields({ displayName, area }, escape) {
  return `<label>이름 <small class="hint">선택</small><input name="displayName" value="${escape(displayName)}" autocomplete="name" maxlength="48"></label>
    <label>거주 지역<select name="area" required>
      <option value="">지역을 선택해 주세요</option>
      ${neighborhoods.map((name) => `<option ${area === name ? "selected" : ""}>${escape(name)}</option>`).join("")}
    </select></label>`;
}

function profileFields(profile, escape) {
  const { photo } = profile;
  return `${profileIdentityFields(profile, escape)}
    ${photo ? `<span class="avatar">${profileImage(photo, escape)}</span>` : ""}
    <label>프로필 사진 <small class="hint">선택</small>
      <input type="file" name="profilePhoto" accept="${profilePhotoAccept}">
    </label>
    ${photo ? '<label class="profile-photo-remove"><input type="checkbox" name="removePhoto"> 기본 프로필 사진으로 변경</label>' : ""}`;
}

export function profileEditForm(profile, escape) {
  return `<form class="form-card plain" data-form="edit-profile">
    ${profileFields(profile, escape)}
    <p class="form-error" role="alert" hidden></p>
    <button class="button primary" type="submit">프로필 저장</button>
  </form>`;
}

export async function readProfileSettings(fields, previousPhoto = "") {
  const displayName = fields.get("displayName")?.trim(), area = fields.get("area");
  if (displayName === undefined || displayName.length > 48 || !neighborhoods.includes(area)) {
    throw new Error("이름과 거주 지역을 확인해 주세요.");
  }

  const file = fields.get("profilePhoto");
  const photo = file?.size ? await readProfilePhoto(file) : fields.has("removePhoto") ? "" : previousPhoto;
  return { displayName, area, photo };
}

async function readProfilePhoto(file) {
  if (!profilePhotoTypes.includes(file.type) || file.size > 12 * 1024 * 1024) {
    throw new Error("12MB 이하의 JPG, PNG 또는 WEBP 사진을 선택해 주세요.");
  }
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const side = Math.min(image.naturalWidth, image.naturalHeight);
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = Math.min(192, side);
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(image, (image.naturalWidth - side) / 2, (image.naturalHeight - side) / 2,
      side, side, 0, 0, canvas.width, canvas.height);
    const photo = canvas.toDataURL("image/jpeg", 0.82);
    if (!photo.startsWith("data:image/jpeg;base64,") || photo.length > 48000) throw new Error();
    return photo;
  } catch {
    throw new Error("사진을 읽지 못했어요. 다른 사진을 선택해 주세요.");
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function previewSignupPhoto(input) {
  const { form } = input;
  const file = input.files[0];
  let photo = "", message = "";
  try {
    if (file?.size) photo = await readProfilePhoto(file);
  } catch (error) { message = error.message; }
  if (!form.isConnected || input.files[0] !== file) return;
  if (message) input.value = "";

  const avatar = form.querySelector(".signup-avatar");
  const preview = avatar.querySelector("img");
  if (photo) preview.src = photo;
  else preview.removeAttribute("src");
  preview.hidden = !photo;
  avatar.querySelector("svg").toggleAttribute("hidden", Boolean(photo));
  form.querySelector(".signup-photo-name").textContent = photo ? file.name : profilePhotoHint;
  form.querySelector('[data-action="clear-signup-photo"]').hidden = !photo;
  const error = form.querySelector(".signup-photo-error");
  error.textContent = message;
  error.hidden = !message;
}

export async function accountRequest(action, credentials) {
  const options = { cache: "no-store", signal: AbortSignal.timeout(20000) };
  if (action !== "session") {
    options.method = "POST";
    options.headers = { "Content-Type": "application/json" };
    options.body = JSON.stringify(credentials ?? {});
  }
  const response = await fetch("/api/account/" + action, options);
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "계정 요청을 처리하지 못했어요.");
  return result;
}

export function accountPage(signup, escape) {
  const brand = `<header class="login-brand" aria-label="렌토">
      <img class="brand-symbol" src="./assets/rento-mascot.png" width="38" height="38" alt="">
      <span>RENTO</span>
    </header>`;
  const credentials = `<label>이메일<input name="email" type="email" autocomplete="username" maxlength="254" required></label>
    <div class="login-field">
      <label for="account-password">비밀번호</label>
      <div class="login-password">
        <input id="account-password" name="password" type="password" autocomplete="${signup ? "new-password" : "current-password"}"
          ${signup ? 'minlength="8" aria-describedby="signup-password-hint"' : ""} maxlength="128" required>
        <button type="button" data-action="login-password" aria-controls="account-password"
          aria-label="비밀번호 보기" aria-pressed="false">보기</button>
      </div>
      ${signup ? '<p id="signup-password-hint" class="hint">8자 이상 입력해 주세요.</p>' : ""}
    </div>`;
  if (signup) {
    return `<div class="login-page signup-page"><div class="login-stack signup-stack">
      ${brand}
      <form class="form-card login-card signup-card" data-form="signup" aria-labelledby="signup-title">
        <h1 id="signup-title">회원가입</h1>
        <fieldset class="signup-section">
          <legend>계정 정보</legend>
          ${credentials}
        </fieldset>
        <fieldset class="signup-section">
          <legend>프로필</legend>
          ${profileIdentityFields({ area: neighborhoods[0] }, escape)}
          <div class="signup-photo">
            <span class="signup-avatar" aria-hidden="true">${icon("user")}<img alt="" hidden></span>
            <div class="signup-photo-copy">
              <strong>프로필 사진 <small class="hint">선택</small></strong>
              <p id="signup-photo-name" class="signup-photo-name">${profilePhotoHint}</p>
            </div>
            <div class="signup-photo-actions">
              <label class="signup-photo-button">
                <input type="file" class="sr-only" name="profilePhoto" accept="${profilePhotoAccept}"
                  aria-label="프로필 사진 선택" aria-describedby="signup-photo-name">
                <span>사진 선택</span>
              </label>
              <button type="button" data-action="clear-signup-photo" aria-label="프로필 사진 지우기" hidden>지우기</button>
            </div>
          </div>
          <p class="signup-photo-error" role="alert" hidden></p>
        </fieldset>
        <p class="form-error" role="alert" hidden></p>
        <button class="button primary" type="submit">가입하기</button>
        <p class="login-signup">이미 계정이 있나요? <a href="#login">로그인</a></p>
      </form>
    </div></div>`;
  }
  return `<div class="login-page">
    <div class="login-stack">
      ${brand}
      <form class="form-card login-card" data-form="login" aria-labelledby="login-title">
        <h1 id="login-title">로그인</h1>
        ${credentials}
        <p class="form-error" role="alert" hidden></p>
        <button class="button primary" type="submit">로그인</button>
        <p class="login-signup">처음이신가요? <a href="#signup">회원가입</a></p>
      </form>
    </div>
  </div>`;
}
