/** Shared styles for the carrier connection surfaces. Kept as source text for reviewable diffs. */
export const shellCss = /* css */ `
:root {
  --brand: #008FEA;
  --brand-600: #0076C7;
  --ink: #21272A;
  --ink-2: #343A3F;
  --muted: #697077;
  --faint: #98A1B2;
  --r: 8px;
  --ease: cubic-bezier(.22, .61, .36, 1);
}
* { box-sizing: border-box; margin: 0; padding: 0 }
html, body { height: 100% }
body {
  font-family: "Inter", -apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", "Helvetica Neue", Arial, sans-serif;
  color: var(--ink);
  background: #fff;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}
.shell {
  display: flex;
  flex-direction: column;
  min-height: 100dvh;
}
.brand-header {
  display: flex;
  align-items: center;
  height: clamp(64px, 5.56vw, 80px);
  padding-inline: clamp(32px, 3.33vw, 64px);
}
.brand-logo { display: block; width: 124px; height: auto }
.layout {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  flex: 1;
}
.artwork { position: relative; overflow: hidden; background: #f1f5f9 }
.artwork img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover }
.local-ready {
  position: absolute;
  right: clamp(24px, 3.33vw, 64px);
  bottom: 28px;
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--ink-2);
  font-size: 12px;
  line-height: 20px;
}
.local-ready::before {
  content: "";
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #16A34A;
  box-shadow: 0 0 0 3px rgb(22 163 74 / 12%);
}
.stage-side {
  display: grid;
  place-items: center;
  min-width: 0;
  padding: 48px 40px 64px;
}
.stage { width: min(100%, 440px) }
.screen { display: none }
.screen.is-active {
  display: block;
  animation: rise .42s var(--ease) both;
}
@keyframes rise {
  from { opacity: 0; transform: translateY(9px) }
  to { opacity: 1; transform: none }
}
.head { margin-bottom: clamp(28px, 3.33vw, 48px); text-align: center }
.head h2 {
  font-size: clamp(28px, 2.78vw, 44px);
  font-weight: 700;
  letter-spacing: -.01em;
  line-height: 1.25;
}
.head p {
  margin-top: 9px;
  font-size: 14px;
  line-height: 1.65;
  color: var(--muted);
}

.options { display: grid; gap: 10px; margin-bottom: 22px }
.option {
  position: relative;
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 15px 16px;
  background: #FBFCFE;
  border: 1px solid #DDE1E6;
  border-radius: var(--r);
  cursor: pointer;
  transition: border-color .16s var(--ease), background .16s var(--ease), box-shadow .16s var(--ease);
}
.option:hover { border-color: #29A8F5; background: #FAFBFF }
.option input { position: absolute; opacity: 0; pointer-events: none }
.option .txt { flex: 1; min-width: 0 }
.option strong {
  display: block;
  font-size: 14px;
  font-weight: 600;
  color: var(--ink);
  letter-spacing: .01em;
}
.option small {
  display: block;
  margin-top: 5px;
  font-size: 12.5px;
  line-height: 1.55;
  color: var(--muted);
}
.option .radio {
  flex: none;
  width: 16px;
  height: 16px;
  margin-top: 2px;
  border-radius: 50%;
  border: 1.5px solid #C9D4EA;
  background: #fff;
  position: relative;
  transition: border-color .16s var(--ease);
}
.option .radio::after {
  content: "";
  position: absolute;
  inset: 3px;
  border-radius: 50%;
  background: var(--brand);
  opacity: 0;
  transform: scale(.6);
  transition: opacity .16s var(--ease), transform .16s var(--ease);
}
.option:has(input:checked) {
  border-color: var(--brand);
  background: #EBF7FF;
  box-shadow: 0 0 0 3px rgba(0, 143, 234, .09);
}
.option:has(input:checked) .radio { border-color: var(--brand) }
.option:has(input:checked) .radio::after { opacity: 1; transform: scale(1) }
.option input:focus-visible ~ .radio { box-shadow: 0 0 0 3px rgba(0, 143, 234, .2) }
.option.is-disabled {
  opacity: .55;
  cursor: not-allowed;
  pointer-events: none;
}

.field { margin-bottom: 18px }
.field label {
  display: block;
  font-size: 12.5px;
  font-weight: 500;
  color: var(--ink-2);
  margin-bottom: 8px;
  letter-spacing: .02em;
}
.control { position: relative }
.control input {
  width: 100%;
  height: 46px;
  padding: 0 14px;
  font-family: inherit;
  font-size: 14px;
  color: var(--ink);
  background: #FFFFFF;
  border: 1px solid #DDE1E6;
  border-radius: var(--r);
  outline: none;
  transition: border-color .18s var(--ease), box-shadow .18s var(--ease), background .18s var(--ease);
}
.control input::placeholder { color: #B4BCCB }
.control input:hover { border-color: #29A8F5 }
.control input:focus {
  background: #fff;
  border-color: var(--brand);
  box-shadow: 0 0 0 3px rgba(0, 143, 234, .13);
}
.control input.mono {
  font-family: "SF Mono", ui-monospace, Menlo, monospace;
  font-size: 13px;
  letter-spacing: -.01em;
}
.control.has-action input { padding-right: 46px }
.reveal {
  position: absolute;
  right: 6px;
  top: 50%;
  transform: translateY(-50%);
  width: 34px;
  height: 34px;
  display: grid;
  place-items: center;
  background: none;
  border: 0;
  border-radius: 8px;
  cursor: pointer;
  color: var(--faint);
  transition: color .15s var(--ease), background .15s var(--ease);
}
.reveal:hover { color: var(--ink-2); background: #EEF2FB }

.managed-portal {
  margin: 0;
  padding: 12px 14px;
  background: #FFFFFF;
  border: 1px solid #DDE1E6;
  border-radius: var(--r);
  font-family: "SF Mono", ui-monospace, Menlo, monospace;
  font-size: 13px;
  color: var(--ink-2);
  word-break: break-all;
}
.plugin-hint {
  margin-top: 14px;
  font-size: 12.5px;
  line-height: 1.55;
  color: var(--muted);
}
.field.is-invalid input {
  border-color: #E5533D;
  background: #FEF6F4;
}
.status {
  display: none;
  margin: 0 0 18px;
  padding: 11px 13px;
  border-radius: 8px;
  font-size: 13px;
  line-height: 1.5;
}
.status.is-on { display: flex; align-items: flex-start; gap: 9px }
.status.is-error {
  background: #FDF1EE;
  border: 1px solid #F7DCD5;
  color: #B4362A;
}
.status.is-info {
  background: #F3F7FF;
  border: 1px solid #D9E4FF;
  color: var(--ink-2);
}
.status svg { flex: none; margin-top: 1px }

.submit {
  width: 100%;
  height: 48px;
  font-family: inherit;
  font-size: 15px;
  font-weight: 600;
  color: #fff;
  background: var(--brand-600);
  border: 0;
  border-radius: var(--r);
  cursor: pointer;
  transition: background .18s var(--ease), box-shadow .18s var(--ease), transform .1s var(--ease);
}
.submit:hover {
  background: #0068AD;
  box-shadow: 0 8px 22px rgba(0, 143, 234, .26);
}
.submit:active {
  transform: translateY(1px);
  box-shadow: 0 3px 10px rgba(0, 143, 234, .2);
}
.submit:focus-visible {
  outline: none;
  box-shadow: 0 0 0 3px rgba(0, 143, 234, .28);
}
.submit:disabled,
.submit:disabled:hover {
  opacity: .55;
  cursor: not-allowed;
  box-shadow: none;
  transform: none;
  background: var(--brand);
}
a.submit {
  display: grid;
  place-items: center;
  text-decoration: none;
}
.shell:has(input[value="personal"]:checked) .enterprise-continue { display: none }
.shell:has(input[value="enterprise"]:checked) .personal-continue { display: none }

.back {
  display: block;
  margin-top: 16px;
  text-align: center;
  font-size: 12.5px;
  color: var(--muted);
  text-decoration: none;
}
.back:hover { color: var(--brand) }

.server {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: -4px 0 22px;
  padding: 9px 12px;
  background: #FFFFFF;
  border: 1px solid #E9EEF9;
  border-radius: 8px;
  font-size: 12px;
  color: var(--ink-2);
}
.server .lamp {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #16A34A;
  flex: none;
  box-shadow: 0 0 0 3px rgba(22, 163, 74, .12);
}
.server code {
  font-family: "SF Mono", ui-monospace, Menlo, monospace;
  font-size: 12px;
  color: var(--ink-2);
  overflow-wrap: anywhere;
}
.server .switch {
  margin-left: auto;
  font-size: 12px;
  color: var(--brand);
  text-decoration: none;
  white-space: nowrap;
}
.server .switch:hover { text-decoration: underline }

.track {
  height: 4px;
  background: #EDF1FA;
  border-radius: 99px;
  overflow: hidden;
  position: relative;
  margin: 24px 0 4px;
}
.track::after {
  content: "";
  position: absolute;
  top: 0;
  bottom: 0;
  width: 36%;
  border-radius: 99px;
  background: var(--brand);
  animation: slide 1.5s cubic-bezier(.45, 0, .55, 1) infinite;
}
@keyframes slide {
  0% { left: -38% }
  100% { left: 100% }
}
.steps { list-style: none; margin-top: 20px }
.steps li {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 8px 0;
  font-size: 13px;
  color: #A6AEBE;
  transition: color .24s var(--ease);
}
.steps li .d {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #DCE3F2;
  flex: none;
  transition: background-color .24s var(--ease), box-shadow .24s var(--ease), transform .24s var(--ease);
}
.steps li.is-active { color: var(--ink); font-weight: 500 }
.steps li.is-active .d {
  background: var(--brand);
  box-shadow: 0 0 0 4px rgba(0, 143, 234, .14);
  transform: scale(1.1);
}
.steps li.is-done { color: var(--ink-2) }
.steps li.is-done .d {
  background: #16A34A;
  box-shadow: 0 0 0 3px rgba(22, 163, 74, .12);
}

@media (prefers-reduced-motion: reduce) {
  .screen.is-active { animation: none }
  .track::after { animation: none }
  * { transition-duration: .001s !important }
}
@media (max-width: 1100px) {
  .stage-side { padding-inline: 32px }
  .stage { max-width: 380px }
}
@media (max-width: 760px) {
  .brand-header { padding-inline: 24px }
  .layout { grid-template-columns: 1fr; grid-template-rows: 1fr auto }
  .artwork { order: 1; background: transparent }
  .artwork img { display: none }
  .local-ready { position: static; justify-content: flex-end; margin: 0 24px 24px }
  .stage-side { padding: 32px 24px 48px }
}
@media (max-height: 700px) {
  .stage-side { padding-block: 28px }
  .head { margin-bottom: 24px }
}
`
