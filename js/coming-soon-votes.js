(function () {
  "use strict";

  const API = "https://pupsy-decap-oauth.pupsystores.workers.dev/api";
  const VISITOR_KEY = "pupsy-coming-soon-voter";

  function visitorId() {
    try {
      let value = localStorage.getItem(VISITOR_KEY);
      if (!value) {
        value = crypto.randomUUID();
        localStorage.setItem(VISITOR_KEY, value);
      }
      return value;
    } catch (_) {
      return crypto.randomUUID();
    }
  }

  function ensureDialog() {
    let dialog = document.getElementById("coming-soon-vote-dialog");
    if (dialog) return dialog;
    dialog = document.createElement("div");
    dialog.id = "coming-soon-vote-dialog";
    dialog.className = "csv-dialog";
    dialog.innerHTML = '<div class="csv-dialog__card" role="dialog" aria-modal="true" aria-labelledby="csv-dialog-title"><button class="csv-dialog__close" type="button" aria-label="დახურვა">×</button><div class="csv-dialog__icon" aria-hidden="true">✓</div><h2 id="csv-dialog-title">გმადლობთ ხმისთვის!</h2><p class="csv-dialog__product"></p><p>დაგვიტოვეთ ტელეფონის ნომერი ან ელფოსტა. პროდუქტის დამატებისას აუცილებლად შეგატყობინებთ.</p><form class="csv-dialog__form"><label for="csv-contact">ტელეფონი ან ელფოსტა</label><input id="csv-contact" name="contact" type="text" autocomplete="email" maxlength="200" placeholder="მაგ. 555 12 34 56 ან name@example.com" required><p class="csv-dialog__error" role="alert"></p><button class="csv-dialog__submit" type="submit">შემატყობინეთ, როცა დაემატება</button><button class="csv-dialog__skip" type="button">ახლა არა</button><p class="csv-dialog__privacy">საკონტაქტო მონაცემს მხოლოდ ამ პროდუქტზე შეტყობინებისთვის გამოვიყენებთ.</p></form><div class="csv-dialog__success" role="status" hidden><span class="csv-dialog__success-icon" aria-hidden="true"><svg viewBox="0 0 52 52" focusable="false"><path d="M14 27l8 8 17-18" /></svg></span><p>კონტაქტი შენახულია — შეგატყობინებთ.</p></div></div>';
    document.body.append(dialog);
    dialog.querySelector(".csv-dialog__close").addEventListener("click", () => dialog.classList.remove("is-open"));
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog || event.target.closest(".csv-dialog__skip")) dialog.classList.remove("is-open");
    });
    dialog.querySelector(".csv-dialog__form").addEventListener("submit", async (event) => {
      event.preventDefault();
      const input = dialog.querySelector("#csv-contact");
      const error = dialog.querySelector(".csv-dialog__error");
      const submit = dialog.querySelector(".csv-dialog__submit");
      error.textContent = "";
      submit.disabled = true;
      try {
        const response = await fetch(`${API}/contacts`, {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ voteId: dialog.dataset.voteId, contact: input.value.trim() }),
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "ვერ მოხერხდა შენახვა. სცადეთ თავიდან.");
        dialog.querySelector(".csv-dialog__form").hidden = true;
        dialog.querySelector(".csv-dialog__success").hidden = false;
        dialog.querySelector(".csv-dialog__card").classList.add("is-success");
      } catch (err) {
        error.textContent = err.message;
      } finally {
        submit.disabled = false;
      }
    });
    return dialog;
  }

  function showDialog(voteId, title) {
    const dialog = ensureDialog();
    dialog.dataset.voteId = voteId;
    dialog.querySelector(".csv-dialog__product").textContent = title;
    dialog.querySelector(".csv-dialog__form").hidden = false;
    dialog.querySelector(".csv-dialog__success").hidden = true;
    dialog.querySelector(".csv-dialog__card").classList.remove("is-success");
    dialog.querySelector(".csv-dialog__error").textContent = "";
    dialog.querySelector("#csv-contact").value = "";
    dialog.classList.add("is-open");
    setTimeout(() => dialog.querySelector("#csv-contact").focus(), 220);
  }

  function mount(productId, title, container, options = {}) {
    if (!container || !productId) return;
    container.querySelector("[data-coming-soon-voter]")?.remove();
    const wrapper = document.createElement(options.inline ? "div" : "section");
    wrapper.dataset.comingSoonVoter = "";
    wrapper.className = options.inline ? "csv-vote csv-vote--inline" : "csv-vote";
    if (!options.inline) {
      const intro = document.createElement("div");
      intro.className = "csv-vote__intro";
      intro.innerHTML = '<span class="csv-vote__icon" aria-hidden="true">♡</span><span class="csv-vote__copy"><strong>გინდა ეს პროდუქტი მალე დაგვემატოს?</strong><span>მიეცი ხმა — შენი ინტერესი დაგვეხმარება არჩევანში.</span></span>';
      wrapper.append(intro);
    }
    const button = document.createElement("button");
    button.type = "button";
    button.className = "csv-vote__button";
    button.setAttribute("aria-pressed", "false");
    button.innerHTML = '<span class="csv-vote__heart" aria-hidden="true">♡</span><span>მინდა მალე დაემატოს</span>';
    const count = document.createElement("span");
    count.className = "csv-vote__count-wrap";
    count.setAttribute("aria-label", "ხმების რაოდენობა");
    count.innerHTML = '<span class="csv-vote__count">…</span><span>ხმა</span>';
    const message = document.createElement("span");
    message.className = "csv-vote__message";
    message.setAttribute("role", "status");
    const actions = document.createElement("div");
    actions.className = "csv-vote__actions";
    actions.append(button, count);
    wrapper.append(actions, message);
    container.append(wrapper);

    fetch(`${API}/votes?productId=${encodeURIComponent(productId)}`)
      .then(response => response.ok ? response.json() : null)
      .then(data => { if (data) button.querySelector(".csv-vote__count").textContent = String(data.count); })
      .catch(() => { button.querySelector(".csv-vote__count").textContent = "♡"; });

    button.addEventListener("click", async (event) => {
      event.preventDefault();
      event.stopPropagation();
      button.disabled = true;
      message.textContent = "ხმა იგზავნება…";
      try {
        const response = await fetch(`${API}/votes`, {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId, title, voterId: visitorId() }),
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "ხმის მიცემა ვერ მოხერხდა.");
        button.querySelector(".csv-vote__count").textContent = String(result.count);
        button.classList.add("is-voted");
        button.setAttribute("aria-pressed", "true");
        message.textContent = result.duplicate ? "ამ პროდუქტზე თქვენი ხმა უკვე დათვლილია." : "თქვენი ხმა დათვლილია!";
        showDialog(result.voteId, title);
      } catch (error) {
        message.textContent = error.message || "ხმის გაგზავნა ვერ მოხერხდა. სცადეთ თავიდან.";
      } finally {
        button.disabled = false;
      }
    });
  }

  const style = document.createElement("style");
  style.textContent = `
    .csv-vote{display:flex;flex-direction:column;gap:14px;width:100%;min-width:0;box-sizing:border-box;margin:18px 0 8px;padding:17px;border:1px solid #ead9cd;border-radius:16px;background:linear-gradient(135deg,#fffdfa,#fbf4ed);box-shadow:0 8px 24px rgb(80 52 33 / 7%);font-family:inherit}
    .csv-vote__intro{display:flex;align-items:center;gap:12px;min-width:0}
    .csv-vote__icon{display:grid;place-items:center;width:42px;height:42px;flex:0 0 42px;border:1px solid #eedbcb;border-radius:14px;background:#f7eade;color:#8a4d2e;font-size:24px;line-height:1}
    .csv-vote__copy{display:grid;gap:4px;min-width:0}
    .csv-vote__copy strong{color:#302720;font-size:14px;font-weight:700;line-height:1.35;overflow-wrap:anywhere}
    .csv-vote__copy>span{color:#77685d;font-size:12px;line-height:1.5;overflow-wrap:anywhere}
    .csv-vote__actions{display:flex;flex-wrap:wrap;align-items:center;gap:9px;min-width:0}
    .csv-vote__button{display:inline-flex;align-items:center;justify-content:center;gap:8px;max-width:100%;min-width:0;min-height:42px;padding:10px 15px;border:1px solid #8a4d2e;border-radius:11px;background:#8a4d2e;color:#fff;font-family:inherit;font-size:13px;font-weight:650;line-height:1.3;text-align:center;white-space:normal;overflow-wrap:anywhere;cursor:pointer;transition:transform .18s ease,background .18s ease,border-color .18s ease,box-shadow .18s ease;box-shadow:0 3px 9px rgb(85 49 29 / 16%)}
    .csv-vote__button:hover{background:#754126;border-color:#754126;transform:translateY(-1px);box-shadow:0 5px 13px rgb(85 49 29 / 20%)}
    .csv-vote__button:disabled{opacity:.65;cursor:wait}
    .csv-vote__button.is-voted{background:#68432f;color:#fff;border-color:#68432f}
    .csv-vote__heart{font-size:19px;line-height:1}.csv-vote__button.is-voted .csv-vote__heart{color:#ffd8c3}
    .csv-vote__count-wrap{display:inline-flex;align-items:center;gap:5px;min-height:32px;padding:0 11px;border:1px solid #ead9cd;border-radius:999px;background:#fff;color:#705b4a;font-size:11px;font-weight:600}
    .csv-vote__count{color:#75452f;font-size:13px;font-weight:750}
    .csv-vote__message{min-height:0;color:#735443;font-size:12px;line-height:1.45}
    .csv-vote__message:empty{display:none}
    .csv-vote--inline{width:auto;gap:8px;margin:9px 10px 12px;padding:11px;border-radius:12px;box-shadow:none}
    .csv-vote--inline .csv-vote__intro{gap:8px}
    .csv-vote--inline .csv-vote__icon{width:30px;height:30px;flex-basis:30px;border-radius:10px;font-size:19px}
    .csv-vote--inline .csv-vote__copy strong{font-size:11px}
    .csv-vote--inline .csv-vote__copy>span{font-size:10px}
    .csv-vote--inline .csv-vote__actions{flex-direction:column;align-items:stretch;gap:6px}
    .csv-vote--inline .csv-vote__button{width:100%;min-height:34px;padding:7px 9px;font-size:10px}
    .csv-vote--inline .csv-vote__count-wrap{align-self:flex-start}
    .csv-vote--inline .csv-vote__count-wrap{min-height:28px;padding:0 8px;font-size:10px}
    .csv-dialog{position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;padding:18px;background:rgb(20 16 14 / 55%);opacity:0;visibility:hidden;transition:opacity .22s ease,visibility .22s ease;font-family:inherit}
    .csv-dialog.is-open{opacity:1;visibility:visible}.csv-dialog__card{position:relative;width:min(100%,420px);padding:28px 24px 22px;border:1px solid #ead9cd;border-radius:20px;background:#fffdfa;color:#2d2824;box-shadow:0 24px 70px rgb(0 0 0 / 25%);transform:translateY(14px) scale(.97);transition:transform .25s cubic-bezier(.2,.75,.25,1)}.is-open .csv-dialog__card{transform:translateY(0) scale(1)}
    .csv-dialog__close{position:absolute;top:12px;right:14px;border:0;background:transparent;color:#75695f;font-size:26px;cursor:pointer}.csv-dialog__icon{display:grid;place-items:center;width:42px;height:42px;border-radius:14px;background:#f4e7dd;color:#8a4d2e;font-weight:800;font-size:20px}.csv-dialog h2{margin:15px 0 7px;font-size:19px;line-height:1.3}.csv-dialog p{margin:7px 0;color:#63584f;font-size:13px;line-height:1.55}.csv-dialog .csv-dialog__product{color:#8a4d2e;font-weight:700}
    .csv-dialog__form{display:grid;gap:9px;margin-top:18px}.csv-dialog__form label{font-size:12px;font-weight:700}.csv-dialog__form input{width:100%;box-sizing:border-box;padding:12px;border:1px solid #ddcec3;border-radius:10px;background:#fff;color:#2d2824;font:inherit;font-size:14px;outline:none}.csv-dialog__form input:focus{border-color:#a86f4c;box-shadow:0 0 0 3px #a86f4c24}.csv-dialog__error{color:#a93226!important;font-size:12px!important}.csv-dialog__submit{border:0;border-radius:10px;padding:12px;background:#8a4d2e;color:#fff;font-family:inherit;font-size:13px;font-weight:700;cursor:pointer}.csv-dialog__submit:disabled{opacity:.6}.csv-dialog__skip{border:0;padding:8px;background:transparent;color:#71675f;font-family:inherit;font-size:12px;font-weight:500;cursor:pointer}.csv-dialog__privacy{font-size:10px!important;color:#83766d!important}.csv-dialog__success[hidden]{display:none}.csv-dialog__success{display:flex;flex-direction:column;align-items:center;gap:15px;margin:26px 0 8px!important;text-align:center;animation:csv-success-arrive .42s cubic-bezier(.2,.8,.25,1) both}.csv-dialog__success p{margin:0!important;color:#31734a!important;font-size:16px!important;font-weight:700}.csv-dialog__success-icon{display:grid;place-items:center;width:82px;height:82px;border-radius:50%;background:#22a45a;box-shadow:0 0 0 9px #22a45a1c;animation:csv-check-pop .55s cubic-bezier(.18,.85,.32,1.3) both}.csv-dialog__success-icon svg{width:48px;height:48px;overflow:visible}.csv-dialog__success-icon path{fill:none;stroke:#fff;stroke-width:5;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:42;stroke-dashoffset:42;animation:csv-check-draw .42s .2s ease-out forwards}@keyframes csv-success-arrive{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}@keyframes csv-check-pop{from{opacity:0;transform:scale(.45)}to{opacity:1;transform:scale(1)}}@keyframes csv-check-draw{to{stroke-dashoffset:0}}
    @media(min-width:421px) and (max-width:900px){.csv-vote:not(.csv-vote--inline){gap:12px;padding:15px;border-radius:15px}.csv-vote__copy strong{font-size:13px}.csv-vote__copy>span{font-size:11px}.csv-vote__button{flex:1 1 190px}}
    @media(min-width:901px){.csv-vote:not(.csv-vote--inline){max-width:540px;padding:19px;gap:15px}.csv-vote:not(.csv-vote--inline) .csv-vote__copy strong{font-size:14px}.csv-vote:not(.csv-vote--inline) .csv-vote__copy>span{font-size:12px}}
    @media(max-width:420px){.csv-vote{gap:11px;margin:14px 0 7px;padding:13px;border-radius:14px}.csv-vote__intro{align-items:flex-start;gap:9px}.csv-vote__icon{width:34px;height:34px;flex-basis:34px;border-radius:11px;font-size:20px}.csv-vote__copy strong{font-size:12px}.csv-vote__copy>span{font-size:10px}.csv-vote__actions{align-items:stretch}.csv-vote__button{flex:1 1 170px;padding:9px 10px;font-size:11px}.csv-vote__count-wrap{align-self:center}.csv-vote--inline{gap:8px;margin:8px 7px 10px;padding:9px;border-radius:11px}.csv-vote--inline .csv-vote__actions{align-items:stretch}.csv-vote--inline .csv-vote__button{flex-basis:100%;font-size:10px}}
    @media(prefers-reduced-motion:reduce){.csv-dialog,.csv-dialog__card,.csv-vote__button,.csv-dialog__success,.csv-dialog__success-icon,.csv-dialog__success-icon path{animation:none;transition:none}.csv-dialog__success-icon path{stroke-dashoffset:0}}
  `;
  style.textContent += ".csv-dialog__form[hidden]{display:none}.csv-dialog__card.is-success>:not(.csv-dialog__success):not(.csv-dialog__close){display:none}.csv-dialog__card.is-success .csv-dialog__success{margin:8px 0!important}";
  document.head.append(style);
  window.PupsyComingSoonVotes = { mount };
})();
