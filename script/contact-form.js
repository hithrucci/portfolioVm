

// CONTACT FORM
(() => {
  "use strict";
  const form = document.querySelector("#contact .contactForm");
  if (!form) return;
  const submit = form.querySelector('button[type="submit"]');
  const status = form.querySelector(".contactFormStatus");
  const originalLabel = submit?.innerHTML || "SUBMIT";
  let pending = false;
  form.addEventListener("submit", async (event) => {
    if (!form.reportValidity()) return;
    event.preventDefault();
    if (pending) return;
    pending = true;
    if (submit) { submit.disabled = true; submit.textContent = "전송 중..."; }
    if (status) { status.textContent = "메시지를 전송하고 있어요."; status.classList.remove("is-error"); }
    try {
      const response = await fetch(form.action, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" }
      });
      if (!response.ok) throw new Error(`Formspree response ${response.status}`);
      form.reset();
      if (status) status.textContent = "메시지가 전송되었습니다. 감사합니다!";
    } catch (error) {
      console.error("[Contact] 메시지 전송 실패", error);
      if (status) {
        status.classList.add("is-error");
        status.textContent = "전송에 실패했어요. 잠시 후 다시 시도해 주세요.";
      }
    } finally {
      pending = false;
      if (submit) { submit.disabled = false; submit.innerHTML = originalLabel; }
    }
  });
})();
