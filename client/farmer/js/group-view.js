// @ts-check
// Draws the neighbour group panel and moves its messages: links to copy or share, replies
// to paste, and the sample neighbours of the demonstration. The rules are in
// group-order.js. Everything from a link is drawn as text.

import { readableDate } from "../lib/dates.js";
import { decodeMessage, encodeMessage } from "../lib/group.js";
import { formatKsh } from "../lib/money.js";
import { FarmerPage } from "./farmer-page.js";
import { t } from "./i18n.js";

/** @typedef {import("../lib/group.js").Message} Message */
/** @typedef {import("../lib/group.js").Plan} Plan */
/** @typedef {import("./group-order.js").GroupOrder} GroupOrder */
/** @typedef {import("./i18n.js").StringKey} StringKey */

/** The sample neighbours. Each runs the same page code as a real one, in memory. */
const SAMPLES = [
  {
    name: "Achieng",
    budget: "9000",
    items: [
      { sku: "maize-seed-h614-10kg", quantity: 1 },
      { sku: "fert-can-50kg", quantity: 1 },
    ],
  },
  { name: "Kiprop", budget: "7000", items: [{ sku: "fert-dap-50kg", quantity: 1 }] },
];

/** How long a new tab waits for the organiser's tab to take a reply. */
const HAND_OVER_MS = 600;

export class GroupView {
  /**
   * @param {{page: FarmerPage, lang: () => import("./i18n.js").Lang, itemName: (sku: string) => string, saveNeed: () => boolean}} app What the panel needs from the page.
   */
  constructor(app) {
    this.app = app;
    /** @type {GroupOrder} */
    this.group = app.page.group;
    /** @type {Plan | null} The plan a link brought, until it is checked. */
    this.pending = null;
    /** The neighbour record the links below were made with. */
    this.linksFor = this.group.member?.key || "";
    this.orderLink = "";
    this.answerLink = "";
    /** @type {FarmerPage[]} */
    this.samples = [];
    /** @type {Promise<void> | null} The sample neighbours' answers while they check a plan. */
    this.answering = null;
    /** Set when another tab took the link this tab was opened with. */
    this.handed = "";
    this.channel = "BroadcastChannel" in window ? new BroadcastChannel("shambalink-group") : null;
  }

  /** Wire the panel, then open the link that brought the visitor here, if any. */
  start() {
    if (this.group.open?.neighbours.some((item) => item.sample) && !this.group.open.settled) {
      // Sample neighbours live only in memory, so a reload ends their unfinished group.
      this.group.end();
    }
    for (const box of document.querySelectorAll(".link-field")) {
      this.buildLinkField(/** @type {HTMLElement} */ (box));
    }
    this.onSubmit("#group-start", () => this.report(this.group.start(this.value("#group-name"))));
    this.on("#group-samples", () => this.startWithSamples());
    this.onSubmit("#group-reply", async () => {
      const input = /** @type {HTMLInputElement} */ (document.querySelector("#group-reply-input"));
      if (this.report(await this.group.accept(input.value))) {
        input.value = "";
      }
    });
    this.onSubmit("#group-plan-paste", async () => {
      const input = /** @type {HTMLInputElement} */ (document.querySelector("#group-plan-paste-input"));
      const read = decodeMessage(input.value);
      if (!read.ok) {
        this.report(read);
      } else if (await this.receive(read.message, input.value)) {
        input.value = "";
      } else {
        this.report({ ok: false, reason: this.t("groupNotPlan") });
      }
    });
    this.on("#group-leave", () => {
      this.pending = null;
      this.orderLink = "";
      this.answerLink = "";
      this.group.leave();
      this.error("");
    });
    this.on("#group-end", () => {
      this.samples = [];
      this.group.end();
      this.error("");
    });
    this.onSubmit("#group-order", () => {
      if (!this.app.saveNeed()) {
        return;
      }
      const made = this.group.order(this.value("#group-member-name"));
      if (made.ok) {
        this.orderLink = this.link(made.message);
        this.answerLink = "";
      }
      this.report(made);
    });
    this.on("#group-check", async () => {
      if (this.pending) {
        this.answerLink = "";
        this.report(await this.group.check(this.pending));
      }
    });
    for (const yes of [true, false]) {
      this.on(yes ? "#group-yes" : "#group-no", async () => {
        const made = await this.group.answer(yes);
        if (!made.ok && made.code === "SUPERSEDED") {
          return;
        }
        this.answerLink = made.ok ? this.link(made.message) : "";
        this.report(made);
      });
    }
    this.channel?.addEventListener("message", (event) => this.takeOver(event.data));
    window.addEventListener("hashchange", () => this.openLink());
    this.openLink();
  }

  // ----- Links -----

  /**
   * @param {Message} message A message.
   * @returns {string} A link to this page that carries it.
   */
  link(message) {
    return `${location.origin}${location.pathname}#group=${encodeMessage(message)}`;
  }

  /** Read a group link from the address bar, and take it out of the address. */
  async openLink() {
    if (!location.hash.startsWith("#group=")) {
      return;
    }
    const text = location.hash;
    history.replaceState(null, "", location.pathname + location.search);
    const read = decodeMessage(text);
    if (!read.ok) {
      this.report({ ok: false, reason: read.reason });
    } else if (read.message.kind === "invite") {
      const joined = await this.group.join(read.message);
      const date = /** @type {HTMLInputElement | null} */ (document.querySelector("#need-date"));
      if (joined.ok && date && !this.app.page.need) {
        date.value = read.message.delivery_by;
      }
      this.report(joined);
    } else if (!(await this.receive(read.message, text))) {
      this.handOver(text, read.message.kind);
    }
    document.querySelector("#group")?.scrollIntoView({ block: "start" });
    /** @type {HTMLElement | null} */ (document.querySelector("#group-heading"))?.focus({ preventScroll: true });
  }

  /**
   * Take in a message this tab expects.
   *
   * @param {Message} message The message.
   * @param {string} text The link it came in.
   * @returns {Promise<boolean>} False when it belongs to another tab.
   */
  async receive(message, text) {
    if (!this.group.expects(message)) {
      return false;
    }
    if (message.kind === "plan") {
      this.pending = message;
      this.answerLink = "";
      this.group.checked = null;
      this.report({ ok: true });
    } else if (message.kind === "invite" && !this.group.open) {
      this.answerLink = "";
      this.report(await this.group.join(message));
    } else {
      this.report(await this.group.accept(text));
    }
    return true;
  }

  /**
   * A messaging app opens each link in a new tab. Offer it to the tab that is waiting for
   * it, which holds the group or the neighbour's order and budget.
   *
   * @param {string} text The link.
   * @param {Message["kind"]} kind What it holds.
   */
  handOver(text, kind) {
    this.error(this.t(kind === "plan" ? "groupPastePlan" : "groupPasteThere"));
    const id = crypto.randomUUID();
    const heard = (/** @type {MessageEvent} */ event) => {
      if (event.data?.taken === id) {
        this.error("");
        this.handed = this.t(kind === "plan" ? "groupPlanTaken" : "groupTaken");
        this.render();
        this.channel?.removeEventListener("message", heard);
      }
    };
    this.channel?.addEventListener("message", heard);
    this.channel?.postMessage({ id, text });
    setTimeout(() => this.channel?.removeEventListener("message", heard), HAND_OVER_MS);
  }

  /**
   * Take a reply another tab offers, when it is for this tab's group.
   *
   * @param {any} offer The other tab's message.
   */
  async takeOver(offer) {
    const read = decodeMessage(offer?.text);
    if (read.ok && (await this.receive(read.message, offer.text))) {
      this.channel?.postMessage({ taken: offer.id });
    }
  }

  /**
   * Fill a link field: a read-only input, a copy button and a share button.
   *
   * @param {HTMLElement} box The empty field, with data-label and data-share.
   */
  buildLinkField(box) {
    const id = `${box.id}-input`;
    const label = document.createElement("label");
    label.htmlFor = id;
    label.dataset.i18n = box.dataset.label;
    const input = document.createElement("input");
    input.id = id;
    input.readOnly = true;
    input.addEventListener("focus", () => input.select());
    const copy = document.createElement("button");
    copy.type = "button";
    copy.dataset.i18n = "groupCopy";
    const told = document.createElement("span");
    told.className = "copied";
    told.setAttribute("role", "status");
    copy.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(input.value);
        told.textContent = this.t("groupCopied");
      } catch {
        input.focus();
        told.textContent = this.t("groupCopyFailed");
      }
      setTimeout(() => (told.textContent = ""), 4000);
    });
    const actions = document.createElement("div");
    actions.className = "actions";
    actions.append(copy);
    if ("share" in navigator) {
      const share = document.createElement("button");
      share.type = "button";
      share.className = "secondary";
      share.dataset.i18n = "groupShare";
      share.addEventListener("click", () => {
        const text = this.t(/** @type {StringKey} */ (box.dataset.share));
        navigator.share({ text, url: input.value }).catch(() => {
          // The person closed the share sheet. The link is still in the field.
        });
      });
      actions.append(share);
    }
    actions.append(told);
    box.replaceChildren(label, input, actions);
  }

  // ----- The sample neighbours -----

  /** Start a group with two sample neighbours, each with its own page and budget in memory. */
  async startWithSamples() {
    if (!this.report(this.group.start(this.value("#group-name") || this.t("groupSampleHost")))) {
      return false;
    }
    const invite = /** @type {import("../lib/group.js").Invite} */ (this.group.invite());
    this.samples = [];
    for (const sample of SAMPLES) {
      const page = new FarmerPage({ dealers: this.app.page.dealers, storage: null, fetch: this.app.page.fetch });
      await page.group.join(invite);
      page.saveBudget(sample.budget);
      page.setNeed({ items: sample.items, delivery_by: invite.delivery_by });
      const order = page.group.order(sample.name);
      if (!order.ok || !this.report(await this.group.accept(encodeMessage(order.message), true))) {
        return false;
      }
      this.samples.push(page);
    }
    return true;
  }

  /**
   * Let the sample neighbours check a new plan and answer it, as real ones would.
   *
   * @returns {Promise<void>} Done once they have answered the current plan.
   */
  answerForSamples() {
    this.answering ??= this.askSamples().finally(() => (this.answering = null));
    return this.answering;
  }

  /** Ask each sample neighbour about the plan, and again if the plan changed meanwhile. */
  async askSamples() {
    let asked = "";
    for (let plan = this.group.plan(); plan && plan.quote_ref !== asked; plan = this.group.plan()) {
      asked = plan.quote_ref;
      const waiting = this.group.open?.neighbours.some((item) => item.sample && this.group.answerOf(item, asked) === "waiting");
      for (const page of waiting ? this.samples : []) {
        if ((await page.group.check(plan)).ok) {
          const answer = await page.group.answer(page.group.fit() === "fits");
          if (answer.ok) {
            await this.group.accept(encodeMessage(answer.message));
          }
        }
      }
    }
  }

  // ----- Drawing -----

  /** Draw the panel from the group's state. */
  render() {
    const group = this.group;
    const open = group.open;
    const member = open ? null : group.member;
    if (this.linksFor !== (group.member?.key || "")) {
      // The tab was cleared, or joined another group. Links hold the old key.
      this.linksFor = group.member?.key || "";
      this.pending = null;
      this.orderLink = "";
      this.answerLink = "";
    }
    this.show("#group-start", !open && !member);
    this.show("#group-host", !!open);
    this.show("#group-guest", !!member);
    if (open) {
      this.renderHost(open);
    } else if (member) {
      this.renderGuest(member);
    } else {
      this.say(this.handed);
    }
    if (this.samples.length) {
      this.answerForSamples();
    }
  }

  /** @param {import("./group-order.js").Open} open The group. */
  renderHost(open) {
    const plan = this.group.plan();
    const quote = plan ? this.app.page.quotes[plan.dealer_id]?.quote : undefined;
    const invite = this.group.invite();
    this.field("#group-invite", invite ? this.link(invite) : "");
    this.field("#group-plan", plan ? this.link(plan) : "");
    this.show("#group-reply", !open.settled);
    this.show("#group-invite", !open.settled);
    this.show("#group-plan-box", !!plan && !open.settled);
    this.show("#group-pair-note", this.group.households() === 2);
    const shares = open.settled || (quote ? this.group.shares(quote) : null);
    const rows = [{ name: open.name, items: open.own, neighbour: null }, ...open.neighbours.map((item) => ({ ...item, neighbour: item }))];
    const body = /** @type {HTMLElement} */ (document.querySelector("#group-rows"));
    body.replaceChildren(
      ...rows.map(({ name, items, neighbour }, index) => {
        const row = document.createElement("tr");
        const who = document.createElement("th");
        who.scope = "row";
        who.textContent = !neighbour ? this.t("groupYou") : neighbour.sample ? this.t("groupSampleName", { name }) : name;
        const share = shares?.[index]?.share;
        const cells = [
          ["groupColOrder", items.map((item) => `${item.quantity} × ${this.app.itemName(item.sku)}`).join(", ")],
          [
            "groupColPays",
            share
              ? this.t("groupPays", { total: formatKsh(share.total_ksh), saved: formatKsh(share.saved_ksh) })
              : this.t("groupAfterQuotes"),
          ],
          ["groupColAnswer", neighbour ? this.answerText(this.group.answerOf(neighbour, plan?.quote_ref ?? ""), !!plan) : ""],
        ].map(([key, value]) => {
          const cell = document.createElement("td");
          cell.dataset.label = this.t(/** @type {StringKey} */ (key));
          cell.textContent = /** @type {string} */ (value);
          return cell;
        });
        if (neighbour && !open.settled) {
          const remove = document.createElement("button");
          remove.type = "button";
          remove.className = "secondary small";
          remove.textContent = this.t("groupRemove", { name });
          remove.addEventListener("click", () => {
            this.group.remove(neighbour.id);
            /** @type {HTMLElement | null} */ (document.querySelector("#group-heading"))?.focus();
          });
          cells[2]?.append(remove);
        }
        row.append(who, ...cells);
        return row;
      }),
    );
    this.say(this.hostStatus(open, plan));
  }

  /**
   * @param {import("./group-order.js").Open} open The group.
   * @param {Plan | null} plan The plan, if there is a best quote.
   * @returns {string} What to do next.
   */
  hostStatus(open, plan) {
    if (open.settled) {
      return this.t("groupSettled");
    }
    if (!open.neighbours.length) {
      return this.t("groupNobody");
    }
    if (!plan) {
      return this.t("groupNeedsQuotes", { households: this.group.households() });
    }
    const saved = formatKsh((this.app.page.quotes[plan.dealer_id]?.quote.delivery_ksh || 0) * (this.group.households() - 1));
    return this.group.disagreement(plan.quote_ref) ? this.t("groupAsk", { saved }) : this.t("groupAgreed", { saved });
  }

  /**
   * @param {"waiting" | "yes" | "no"} answer The answer.
   * @param {boolean} asked Whether there is a plan to answer.
   * @returns {string} It in words.
   */
  answerText(answer, asked) {
    if (this.group.open?.settled) {
      return `✓ ${this.t("groupYes")}`;
    }
    return answer === "yes"
      ? `✓ ${this.t("groupYes")}`
      : answer === "no"
        ? `✕ ${this.t("groupNo")}`
        : this.t(asked ? "groupWaiting" : "groupNoPlan");
  }

  /** @param {import("./group-order.js").Member} member The neighbour's record. */
  renderGuest(member) {
    const checked = this.group.checked;
    this.show("#group-plan-paste", !!member.items);
    this.field("#group-order-link", this.orderLink);
    this.show("#group-order-link", !!this.orderLink);
    const dealer = this.app.page.dealers.find((item) => item.dealer_id === this.pending?.dealer_id);
    this.show("#group-check-box", !!this.pending);
    const check = document.querySelector("#group-check");
    if (check) {
      check.textContent = this.t("groupCheck", { dealer: dealer?.name || "" });
    }
    this.show("#group-checked", !!checked);
    if (checked) {
      const { share } = checked;
      const fit = this.group.fit();
      this.text(
        "#group-share",
        this.t("groupShareLine", {
          dealer: checked.dealer,
          goods: formatKsh(share.goods_ksh),
          delivery: formatKsh(share.delivery_ksh),
          households: checked.plan.households,
          total: formatKsh(share.total_ksh),
          alone: formatKsh(share.alone_ksh),
          date: readableDate(checked.plan.delivery_by, this.app.lang()),
        }),
      );
      this.text("#group-fit", this.t(fit === "fits" ? "groupFits" : fit === "over" ? "groupOver" : "groupNoBudget"));
      this.field("#group-answer", this.answerLink);
      this.show("#group-answer", !!this.answerLink);
    }
    this.say(
      checked
        ? this.t("groupPlanTrue")
        : this.pending
          ? this.t("groupPlanHere")
          : this.t("groupInvited", { from: member.from, date: readableDate(member.delivery_by, this.app.lang()) }),
    );
  }

  // ----- Small helpers -----

  /**
   * @param {StringKey} key A string.
   * @param {Record<string, string | number>} [values] Its values.
   * @returns {string} The text in the page's language.
   */
  t(key, values) {
    return t(this.app.lang(), key, values);
  }

  /**
   * Show a refusal, or clear the last one, and draw.
   *
   * @param {{ok: boolean, reason?: string}} result A result.
   * @returns {boolean} Whether it went through.
   */
  report(result) {
    this.error(result.ok ? "" : result.reason || "");
    this.app.page.changed();
    return result.ok;
  }

  /** @param {string} message The error, or "" to hide it. */
  error(message) {
    this.text("#group-error", message);
    this.show("#group-error", !!message);
  }

  /** @param {string} message The status. */
  say(message) {
    const line = document.querySelector("#group-status");
    if (line && line.textContent !== message) {
      line.textContent = message;
    }
  }

  /**
   * @param {string} selector An element.
   * @param {string} text Its text.
   */
  text(selector, text) {
    const element = document.querySelector(selector);
    if (element) {
      element.textContent = text;
    }
  }

  /**
   * @param {string} selector A link field.
   * @param {string} link Its link.
   */
  field(selector, link) {
    const input = /** @type {HTMLInputElement | null} */ (document.querySelector(`${selector}-input`));
    if (input && input.value !== link) {
      input.value = link;
    }
  }

  /**
   * @param {string} selector An element.
   * @param {boolean} visible Whether to show it.
   */
  show(selector, visible) {
    const element = /** @type {HTMLElement | null} */ (document.querySelector(selector));
    if (element) {
      element.hidden = !visible;
    }
  }

  /**
   * @param {string} selector An input.
   * @returns {string} What it holds.
   */
  value(selector) {
    return /** @type {HTMLInputElement | null} */ (document.querySelector(selector))?.value || "";
  }

  /**
   * @param {string} selector A button.
   * @param {() => void} run What it does.
   */
  on(selector, run) {
    document.querySelector(selector)?.addEventListener("click", run);
  }

  /**
   * @param {string} selector A form.
   * @param {() => void} run What it does.
   */
  onSubmit(selector, run) {
    document.querySelector(selector)?.addEventListener("submit", (event) => {
      event.preventDefault();
      run();
    });
  }
}
