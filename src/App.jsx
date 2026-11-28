import { useState, useEffect, useRef, useCallback, useMemo } from "react";

// ═══════════════════════════════════════════════════════════════
// CODE.scent v0.6
// 3 languages · 6 channels · SensoryLab 6ch + NeuroAir
// Python(2) + FORTRAN I(1) + CODE SMELL(1) + COBOL(2)
// Web Serial (USB) · UI: RU / EN
// ═══════════════════════════════════════════════════════════════

// ── UI strings ─────────────────────────────────────────────
const I18N = {
  ru: {
    tagline: "КОД → АРОМАТ · 6 КАНАЛОВ · USB",
    status: { alive: "живой", dead: "мёртв", zombie: "зомби" },
    channelsShort: (n) => `${n} аромат${n === 1 ? "" : "а"}`,
    diff: { on: "РАСПЫЛЕНИЕ", off: "ОЖИДАНИЕ" },
    diffTitle: { on: "Идёт распыление аромата", off: "Диффузор в режиме ожидания" },
    conn: { disconnected: "USB: НЕТ", connecting: "USB: …", connected: "USB: ОК", error: "USB: ОШИБКА" },
    connTitle: {
      disconnected: "Диффузор не подключён. Нажмите, чтобы подключить по USB.",
      connecting: "Подключение к диффузору…",
      connected: "Диффузор подключён. Нажмите, чтобы открыть настройки.",
      error: "Ошибка подключения. Нажмите, чтобы подключиться снова.",
    },
    settings: "Настройки подключения",
    help: "Как это работает",
    fullscreen: "Полный экран",
    langSwitch: "Язык интерфейса",
    baud: "Скорость порта (baud)",
    baudHint: "Обычно 115200. Менять, только если так настроено устройство.",
    connect: "ПОДКЛЮЧИТЬ", disconnect: "ОТКЛЮЧИТЬ",
    connectHint: "Браузер откроет список портов — выберите диффузор (USB Serial). Нужен Chrome или Edge.",
    serialLog: "ЖУРНАЛ ПОРТА", clear: "ОЧИСТИТЬ",
    testTitle: "Сервисные команды",
    help_: "СПРАВКА", reset: "СБРОС", fan50: "ВЕНТ. 50%", fanMax: "ВЕНТ. МАКС", fanOff: "ВЕНТ. ВЫКЛ",
    customCmd: "Своя команда, Enter — отправить…", send: "ОТПРАВИТЬ",
    err: {
      unsupported: "Этот браузер не поддерживает USB-порт (Web Serial). Откройте страницу в Chrome или Edge.",
      unplugged: "Диффузор отключён от USB. Проверьте кабель и подключитесь снова.",
      noPort: "Порт не выбран. Нажмите «Подключить» и выберите устройство в списке.",
    },
    pickLang: "Выберите язык",
    modeSample: (ext) => `пример ${ext}`,
    modeCustom: "свой код ✎",
    modeHintSample: "Это готовый пример. Чтобы понюхать свой код, откройте «свой код ✎».",
    modeHintCustom: "Вставьте или напишите код. Пока поле пустое, аромат считается по примеру.",
    placeholder: (name) => `Вставьте сюда код на ${name}…\n\nКомментарии, вложенность и объём кода\nменяют силу ароматов.`,
    lines: (n) => `${n} стр.`,
    smellTitle: (s) => `☠ ЗАПАХ КОДА: ${s}%`,
    smellIntro: "Найденные проблемы добавляют «горелый» аромат ☠:",
    clean: "✓ Код чист — горелого запаха нет.",
    mixer: (name) => `МИКШЕР — ${name}`,
    mixerHint: "Сила каждого аромата (0–100) рассчитана по коду. Потяните ползунок, чтобы изменить.",
    smellPythonOnly: "☠ запах кода анализируется только для Python — здесь его можно задать вручную.",
    resetAuto: "↺ вернуть значения из кода",
    diffuse: "▶ РАСПЫЛИТЬ", stop: "■ СТОП",
    diffuseHint: (s) => `Распыление длится ${s} с. Нажмите ещё раз, чтобы остановить раньше.`,
    notConnected: "Диффузор не подключён — аромат не будет выпущен.",
    connectNow: "Подключить",
    askStaff: "Пожалуйста, позовите сотрудника.",
    staffOn: "Режим оператора включён",
    staffOff: "Выйти из режима оператора",
    cmdLabel: "Команда USB",
    emptyLine1: "Мёртвые языки нельзя запустить.",
    emptyLine2: "Но можно вдохнуть.",
    emptyCta: "↑ Выберите язык программирования, чтобы начать",
    overlayText: "Выберите язык программирования на аромадиффузоре и вставьте перфокарту в щель устройства в нижней части",
    ok: "OK",
    close: "ЗАКРЫТЬ",
    helpSteps: [
      "Выберите язык на аромадиффузоре и вставьте его перфокарту в щель внизу устройства.",
      "Выберите тот же язык на экране.",
      "Оставьте пример или откройте «свой код ✎» и вставьте свой.",
      "Программа анализирует код: комментарии и пустые строки «облегчают» аромат, вложенность и объём делают его гуще.",
      "Нажмите ▶ РАСПЫЛИТЬ. Через 10 секунд распыление остановится само.",
    ],
    legendTitle: "Обозначения",
    legend: [
      ["▮", "Ползунок — сила аромата от 0 до 100. Значение считается по коду, но его можно поменять."],
      ["☠", "Запах кода — «горелый» аромат за ошибки и плохие практики (только Python)."],
      ["USB", "Состояние связи с диффузором: ОК — подключён, НЕТ — не подключён (позовите сотрудника)."],
    ],
    smell: {
      brackets: (s) => `Несбалансированные скобки: ${s}`,
      quote: 'Незакрытая кавычка "',
      longLines: (n) => `${n} строк длиннее 120 символов`,
      deep: (n) => `Вложенность больше 4 уровней: ${n} строк`,
      magic: (s) => `Магические числа: ${s}`,
      emptyExcept: (n) => `Пустые except: ${n}`,
      prints: (n) => `Слишком много print: ${n}`,
      gibberish: "Нераспознаваемый код",
      dupes: (n) => `Повторяющиеся строки: ${n}`,
      goto: "GO TO",
      noComments: "Нет комментариев",
      noStopRun: "Нет STOP RUN",
      col72: (n) => `${n} строк выходят за 72-ю колонку`,
    },
  },
  en: {
    tagline: "CODE → AROMA · 6 CHANNELS · USB",
    status: { alive: "alive", dead: "dead", zombie: "zombie" },
    channelsShort: (n) => `${n} scent${n === 1 ? "" : "s"}`,
    diff: { on: "DIFFUSING", off: "STANDBY" },
    diffTitle: { on: "Scent is being released", off: "Diffuser is on standby" },
    conn: { disconnected: "USB: OFF", connecting: "USB: …", connected: "USB: OK", error: "USB: ERROR" },
    connTitle: {
      disconnected: "Diffuser not connected. Tap to connect via USB.",
      connecting: "Connecting to the diffuser…",
      connected: "Diffuser connected. Tap to open settings.",
      error: "Connection error. Tap to reconnect.",
    },
    settings: "Connection settings",
    help: "How it works",
    fullscreen: "Fullscreen",
    langSwitch: "Interface language",
    baud: "Port speed (baud)",
    baudHint: "Usually 115200. Change only if the device is configured differently.",
    connect: "CONNECT", disconnect: "DISCONNECT",
    connectHint: "The browser will list available ports — pick the diffuser (USB Serial). Requires Chrome or Edge.",
    serialLog: "SERIAL LOG", clear: "CLEAR",
    testTitle: "Service commands",
    help_: "HELP", reset: "RESET", fan50: "FAN 50%", fanMax: "FAN MAX", fanOff: "FAN OFF",
    customCmd: "Custom command, Enter to send…", send: "SEND",
    err: {
      unsupported: "This browser can't access USB ports (Web Serial). Open the page in Chrome or Edge.",
      unplugged: "The diffuser was unplugged. Check the cable and connect again.",
      noPort: "No port selected. Press Connect and pick the device from the list.",
    },
    pickLang: "Choose a language",
    modeSample: (ext) => `${ext} sample`,
    modeCustom: "your code ✎",
    modeHintSample: "This is a ready-made sample. To smell your own code, open “your code ✎”.",
    modeHintCustom: "Paste or type code. While the field is empty, the scent is based on the sample.",
    placeholder: (name) => `Paste your ${name} code here…\n\nComments, nesting and code size\nchange the strength of each scent.`,
    lines: (n) => `${n} lines`,
    smellTitle: (s) => `☠ CODE SMELL: ${s}%`,
    smellIntro: "Each problem found adds the “burnt” ☠ scent:",
    clean: "✓ Clean code — no burnt smell.",
    mixer: (name) => `MIXER — ${name}`,
    mixerHint: "Each scent's strength (0–100) is calculated from the code. Drag a slider to change it.",
    smellPythonOnly: "☠ code smell is analyzed for Python only — here you can set it manually.",
    resetAuto: "↺ restore values from code",
    diffuse: "▶ DIFFUSE", stop: "■ STOP",
    diffuseHint: (s) => `Diffusion lasts ${s} s. Press again to stop early.`,
    notConnected: "Diffuser not connected — no scent will be released.",
    connectNow: "Connect",
    askStaff: "Please ask a member of staff.",
    staffOn: "Staff mode on",
    staffOff: "Exit staff mode",
    cmdLabel: "USB command",
    emptyLine1: "Dead languages can't be run.",
    emptyLine2: "But they can be inhaled.",
    emptyCta: "↑ Choose a programming language to begin",
    overlayText: "Choose a programming language on the aroma diffuser and insert the punch card into the slot at the bottom of the device",
    ok: "OK",
    close: "CLOSE",
    helpSteps: [
      "Choose a language on the aroma diffuser and insert its punch card into the slot at the bottom of the device.",
      "Select the same language on screen.",
      "Keep the sample, or open “your code ✎” and paste your own.",
      "The code is analyzed: comments and blank lines make the scent lighter, nesting and size make it denser.",
      "Press ▶ DIFFUSE. Diffusion stops automatically after 10 seconds.",
    ],
    legendTitle: "Legend",
    legend: [
      ["▮", "Slider — scent strength from 0 to 100. Calculated from the code, but you can change it."],
      ["☠", "Code smell — a “burnt” scent added for bugs and bad practices (Python only)."],
      ["USB", "Link to the diffuser: OK — connected, OFF — not connected (ask staff)."],
    ],
    smell: {
      brackets: (s) => `Unbalanced brackets: ${s}`,
      quote: 'Unclosed quote "',
      longLines: (n) => `${n} lines longer than 120 chars`,
      deep: (n) => `Nesting deeper than 4: ${n} lines`,
      magic: (s) => `Magic numbers: ${s}`,
      emptyExcept: (n) => `Empty except blocks: ${n}`,
      prints: (n) => `Too many print calls: ${n}`,
      gibberish: "Unrecognizable code",
      dupes: (n) => `Duplicate lines: ${n}`,
      goto: "GO TO",
      noComments: "No comments",
      noStopRun: "No STOP RUN",
      col72: (n) => `${n} lines past column 72`,
    },
  },
};

const LANG_TEXT = {
  ru: {
    python: { author: "Гвидо ван Россум, CWI Amsterdam", philosophy: "Красивое лучше уродливого. Простое лучше сложного." },
    fortran: { author: "Джон Бэкус, IBM · для IBM 704", philosophy: "Ни компилятора, ни машины. Язык-призрак, чей синтаксис живёт в потомках." },
    cobol: { author: "Грейс Хоппер / CODASYL · Пентагон", philosophy: "Язык, который никто не пишет, но невозможно выключить. 95% банкоматов." },
  },
  en: {
    python: { author: "Guido van Rossum, CWI Amsterdam", philosophy: "Beautiful is better than ugly. Simple is better than complex." },
    fortran: { author: "John Backus, IBM · for the IBM 704", philosophy: "No compiler, no machine. A ghost language whose syntax lives on in its descendants." },
    cobol: { author: "Grace Hopper / CODASYL · Pentagon", philosophy: "A language nobody writes, yet nobody can switch off. 95% of ATMs." },
  },
};

function detectUiLang() {
  try {
    const q = new URLSearchParams(window.location.search).get("lang");
    if (q === "ru" || q === "en") return q;
  } catch (_) {}
  try {
    const saved = localStorage.getItem("codescent.uiLang");
    if (saved === "ru" || saved === "en") return saved;
  } catch (_) {}
  return "en";
}

// ── Languages ──────────────────────────────────────────────
// note: "top" = top note (верхняя), "base" = base note (базовая)
const LANGS = {
  python: {
    name: "Python", year: 1991, ext: ".py", status: "alive",
    color: "#4EC9B0", dim: "#4EC9B011",
    channels: [
      { id: 1, scent: "Green tea", code: "MA/1439", note: "top", icon: "🍃", base: 75 },
      { id: 2, scent: "Cappuccino", code: "MA/1308", note: "base", icon: "☕", base: 55 },
    ],
    sample: `# The Zen of Python
import this

def fibonacci(n):
    """Beautiful is better than ugly."""
    a, b = 0, 1
    for _ in range(n):
        yield a
        a, b = b, a + b

# Simple is better than complex
for num in fibonacci(21):
    print(num)`,
    comment: "#",
    keywords: { branch: ["if", "elif", "else"], loop: ["for", "while"], err: ["except", "finally"] },
  },
  fortran: {
    name: "FORTRAN I", year: 1957, ext: ".f", status: "dead",
    color: "#8B7355", dim: "#8B735511",
    channels: [
      { id: 3, scent: "Pine (rosin)", code: "MP822/W2", note: "base", icon: "√", base: 70 },
    ],
    sample: `C     FORTRAN I — IBM 704 (1957)
C     COMPUTE FIBONACCI SEQUENCE
C     FIXED FORMAT: COLS 7-72
      DIMENSION IFIB(21)
      IFIB(1) = 0
      IFIB(2) = 1
      DO 10 I = 3, 21
        IFIB(I) = IFIB(I-1) + IFIB(I-2)
   10 CONTINUE
      DO 20 I = 1, 21
        WRITE(6,100) I, IFIB(I)
  100   FORMAT(1X,I3,5X,I10)
   20 CONTINUE
      STOP
      END`,
    comment: "C",
    keywords: { branch: ["IF", "ELSE", "THEN"], loop: ["DO", "CONTINUE"], err: [] },
  },
  cobol: {
    name: "COBOL", year: 1959, ext: ".cbl", status: "zombie",
    color: "#A0826D", dim: "#A0826D11",
    channels: [
      { id: 5, scent: "Tobacco", code: "MA/1547", note: "top", icon: "🚬", base: 65 },
      { id: 6, scent: "Leather", code: "MA/1622", note: "base", icon: "🏛", base: 60 },
    ],
    sample: `       IDENTIFICATION DIVISION.
       PROGRAM-ID. FIBONACCI.
       AUTHOR. GRACE HOPPER.
      *    COBOL — CODASYL, 1959
      *    STILL RUNS 95% OF ATM TRANSACTIONS
       DATA DIVISION.
       WORKING-STORAGE SECTION.
       01  WS-N        PIC 9(2) VALUE 21.
       01  WS-FIRST    PIC 9(10) VALUE 0.
       01  WS-SECOND   PIC 9(10) VALUE 1.
       01  WS-NEXT     PIC 9(10) VALUE 0.
       01  WS-COUNT    PIC 9(2) VALUE 0.
       PROCEDURE DIVISION.
           PERFORM VARYING WS-COUNT FROM 1
               BY 1 UNTIL WS-COUNT > WS-N
               DISPLAY WS-FIRST
               ADD WS-FIRST TO WS-SECOND
                   GIVING WS-NEXT
               MOVE WS-SECOND TO WS-FIRST
               MOVE WS-NEXT TO WS-SECOND
           END-PERFORM.
           STOP RUN.`,
    comment: "*",
    keywords: { branch: ["IF", "ELSE", "EVALUATE", "WHEN"], loop: ["PERFORM", "UNTIL", "VARYING"], err: ["ON EXCEPTION", "NOT ON EXCEPTION"] },
  },
};

const STATUS_STYLE = {
  dead: { color: "#d07070", background: "#2a0e0e" },
  zombie: { color: "#d0a860", background: "#2a1e0a" },
  alive: { color: "#70c080", background: "#0c2a12" },
};

const SMELL_CHANNEL = { id: 4, code: "MM2435/16", icon: "☠", color: "#E04040" };

// ── Code Analyzer ──────────────────────────────────────────
function analyzeCode(code, lang, S) {
  if (!code.trim()) return { modulation: { air: 0, complexity: 0, mass: 0 }, smellScore: 0, smells: [], metrics: {} };
  const allLines = code.split("\n");
  const lines = allLines.filter((l) => l.trim().length > 0);
  const total = lines.length;
  if (total === 0) return { modulation: { air: 0, complexity: 0, mass: 0 }, smellScore: 0, smells: [], metrics: {} };

  const cc = lang.comment;
  const commentLines = lines.filter((l) => {
    const t = l.trim();
    if (cc === "C") return /^[Cc*]/.test(t);
    if (cc === "*") return t.length > 6 && t[6] === "*";
    return t.startsWith(cc);
  }).length;
  const emptyLines = allLines.filter((l) => l.trim().length === 0).length;
  const airRatio = (commentLines + emptyLines) / Math.max(allLines.length, 1);
  const baseIndent = lang.name === "COBOL" ? 3 : lang.name === "FORTRAN I" ? 3 : 0;
  const depths = lines.map((l) => { const m = l.match(/^(\s+)/); return m ? Math.max(0, Math.floor(m[1].replace(/\t/g, "    ").length / 2) - baseIndent) : 0; });
  const maxDepth = Math.max(...depths, 0);
  const kw = lang.keywords;
  const branchCount = lines.filter((l) => kw.branch.some((k) => new RegExp("\\b" + k + "\\b", "i").test(l))).length;
  const loopCount = lines.filter((l) => kw.loop.some((k) => new RegExp("\\b" + k + "\\b", "i").test(l))).length;
  const complexityRaw = (maxDepth / 8) * 0.4 + (branchCount / Math.max(total, 1)) * 0.3 + (loopCount / Math.max(total, 1)) * 0.3;
  const massNorm = Math.min(total / 60, 1);

  const smells = [];
  let smellScore = 0;
  const add = (text, weight) => { smells.push({ text, weight }); smellScore += weight; };

  const opens = { "(": 0, "[": 0, "{": 0 };
  const closes = { ")": "(", "]": "[", "}": "{" };
  let doubleQ = 0;
  for (const ch of code) { if (ch in opens) opens[ch]++; if (ch in closes) opens[closes[ch]]--; if (ch === '"') doubleQ++; }
  const unmatched = Object.entries(opens).filter(([, v]) => v !== 0);
  if (unmatched.length > 0) add(S.brackets(unmatched.map(([k, v]) => `${k}${v > 0 ? "+" : ""}${v}`).join(", ")), 25);
  if (doubleQ % 2 !== 0) add(S.quote, 20);

  const longLines = lines.filter((l) => l.length > 120).length;
  if (longLines > 0) add(S.longLines(longLines), longLines * 3);

  const deepLines = depths.filter((d) => d > 4).length;
  if (deepLines > 0) add(S.deep(deepLines), deepLines * 4);

  const magicNums = code.match(/(?<![a-zA-Z_\d.])\d{2,}(?!\d*[.eE]\d)(?![a-zA-Z_])/g) || [];
  const realMagic = magicNums.filter((n) => !["00", "01", "02", "05", "10", "20", "21", "77", "88", "99", "100", "1000", "255", "256", "1024"].includes(n));
  if (realMagic.length > 2) add(S.magic(realMagic.slice(0, 5).join(", ")), realMagic.length * 2);

  if (lang.name === "Python") {
    const ee = (code.match(/except.*:\s*\n\s*(pass|\.\.\.)\s*$/gm) || []).length;
    if (ee > 0) add(S.emptyExcept(ee), ee * 10);
    const pr = (code.match(/\bprint\s*\(/g) || []).length;
    if (pr > 5) add(S.prints(pr), Math.min(pr * 2, 15));
    const pyKw = /\b(def|class|if|elif|else|for|while|import|from|return|print|try|except|with|as|in|not|and|or|is|None|True|False|self|lambda|yield|raise|pass|break|continue|global|del|assert)\b/;
    const pySyntax = /[=:(){}\[\]@#]/;
    const meaningful = lines.filter((l) => l.trim().length > 0);
    if (meaningful.length >= 3) {
      const recognized = meaningful.filter((l) => pyKw.test(l) || pySyntax.test(l)).length;
      if (recognized / meaningful.length < 0.25) add(S.gibberish, 95);
    }
  }

  let dupeCount = 0;
  for (let i = 1; i < lines.length; i++) { if (lines[i].trim() === lines[i - 1].trim() && lines[i].trim().length > 5) dupeCount++; }
  if (dupeCount > 2) add(S.dupes(dupeCount), dupeCount * 4);

  if (/\bgo\s*to\b/i.test(code)) add(S.goto, 15);
  if (commentLines === 0 && total > 10) add(S.noComments, 8);

  if (lang.name === "COBOL" && !/STOP\s+RUN/i.test(code) && total > 5) add(S.noStopRun, 10);
  if (lang.name === "FORTRAN I") {
    const bad72 = lines.filter((l) => l.length > 72).length;
    if (bad72 > 0) add(S.col72(bad72), bad72 * 5);
  }

  smellScore = Math.min(smellScore, 95);
  return {
    modulation: { air: Math.round(airRatio * 100), complexity: Math.round(Math.min(complexityRaw, 1) * 100), mass: Math.round(massNorm * 100) },
    smellScore, smells,
    metrics: { lines: total, comments: commentLines, emptyLines, maxDepth, branches: branchCount, loops: loopCount },
  };
}

function computeChannelValues(lang, analysis) {
  if (!analysis) return lang.channels.map((c) => ({ id: c.id, value: c.base }));
  const { air, complexity, mass } = analysis.modulation;
  return lang.channels.map((c) => {
    let val = c.base;
    if (c.note === "top") { val += (air / 100) * 18; val += (complexity / 100) * 8; }
    if (c.note === "base") { val -= (air / 100) * 8; val += (mass / 100) * 18; val += (complexity / 100) * 10; }
    if (lang.channels.length === 1) { val += (mass / 100) * 12; val += (complexity / 100) * 12; val -= (air / 100) * 5; }
    return { id: c.id, value: Math.round(Math.max(5, Math.min(95, val))) };
  });
}

function buildSerial(ch) {
  return ch.map((c) => {
    const pwm = Math.round(c.value / 100 * 4095);
    return `p ${c.id - 1} ${pwm} 0`;
  }).join("\n");
}

// ── Device Connection ──────────────────────────────────────
const CONN = { disconnected: "disconnected", connecting: "connecting", connected: "connected", error: "error" };
const CONN_COLORS = { disconnected: "#999", connecting: "#c0a040", connected: "#40c050", error: "#E04040" };

function useSerialConnection() {
  const portRef = useRef(null);
  const writerRef = useRef(null);
  const readerRef = useRef(null);
  const readLoopRef = useRef(false);
  const [status, setStatus] = useState(CONN.disconnected);
  // error: "" | "unsupported" | "unplugged" | "noPort" | raw message
  const [error, setError] = useState("");
  const [log, setLog] = useState([]);

  const appendLog = useCallback((entry) => {
    setLog((prev) => {
      const next = [...prev, { ...entry, ts: Date.now() }];
      return next.length > 50 ? next.slice(-50) : next;
    });
  }, []);

  const startReader = useCallback(async (port) => {
    if (!port.readable) return;
    readLoopRef.current = true;
    const decoder = new TextDecoderStream();
    port.readable.pipeTo(decoder.writable).catch(() => {});
    const reader = decoder.readable.getReader();
    readerRef.current = reader;
    let lineBuf = "";
    try {
      while (readLoopRef.current) {
        const { value, done } = await reader.read();
        if (done) break;
        if (value) {
          lineBuf += value;
          const parts = lineBuf.split("\n");
          lineBuf = parts.pop();
          parts.forEach((line) => {
            const trimmed = line.replace(/\r/g, "").trim();
            if (trimmed) appendLog({ dir: "rx", text: trimmed });
          });
        }
      }
    } catch (err) {
      if (readLoopRef.current) {
        appendLog({ dir: "sys", text: `Read error: ${err.message}` });
      }
    } finally {
      if (lineBuf.trim()) appendLog({ dir: "rx", text: lineBuf.trim() });
      try { reader.releaseLock(); } catch (_) {}
      readerRef.current = null;
    }
  }, [appendLog]);

  const cleanup = useCallback(async () => {
    readLoopRef.current = false;
    if (readerRef.current) { try { await readerRef.current.cancel(); } catch (_) {} readerRef.current = null; }
    if (writerRef.current) { try { writerRef.current.releaseLock(); } catch (_) {} writerRef.current = null; }
    if (portRef.current) { try { await portRef.current.close(); } catch (_) {} portRef.current = null; }
  }, []);

  const connect = useCallback(async (cfg) => {
    if (!navigator.serial) { setError("unsupported"); setStatus(CONN.error); return; }
    try {
      setStatus(CONN.connecting); setError("");
      const port = await navigator.serial.requestPort();
      await port.open({ baudRate: parseInt(cfg.baudRate) || 115200 });
      portRef.current = port;
      const writer = port.writable.getWriter();
      writerRef.current = writer;
      startReader(port);
      port.addEventListener("disconnect", () => {
        appendLog({ dir: "sys", text: "USB disconnected" });
        setStatus(CONN.error); setError("unplugged");
        cleanup();
      });
      setStatus(CONN.connected);
      appendLog({ dir: "sys", text: `Connected @ ${cfg.baudRate} baud` });
    } catch (err) {
      if (err.name === "NotFoundError") { setError("noPort"); }
      else { setError(err.message || "Serial error"); }
      setStatus(CONN.error);
    }
  }, [startReader, cleanup, appendLog]);

  const disconnect = useCallback(async () => {
    appendLog({ dir: "sys", text: "Disconnected by user" });
    await cleanup();
    setStatus(CONN.disconnected); setError("");
  }, [cleanup, appendLog]);

  const write = useCallback(async (message) => {
    if (!writerRef.current) return false;
    try {
      const encoder = new TextEncoder();
      const lines = message.split("\n").filter((l) => l.trim());
      for (const line of lines) {
        await writerRef.current.write(encoder.encode(line + "\n"));
        if (lines.length > 1) await new Promise((r) => setTimeout(r, 50));
      }
      appendLog({ dir: "tx", text: message });
      return true;
    } catch (err) {
      setError(err.message); setStatus(CONN.error);
      appendLog({ dir: "sys", text: `Write error: ${err.message}` });
      return false;
    }
  }, [appendLog]);

  const clearLog = useCallback(() => setLog([]), []);

  useEffect(() => () => { readLoopRef.current = false; cleanup(); }, [cleanup]);

  return { status, error, connect, disconnect, write, log, clearLog };
}

// ── Vertical Slider ────────────────────────────────────────
function VSlider({ value, onChange, color, icon, disabled, glow, label }) {
  const ref = useRef(null); const drag = useRef(false);
  const calc = useCallback((e) => {
    if (!ref.current || disabled) return;
    const r = ref.current.getBoundingClientRect();
    const y = (e.touches ? e.touches[0].clientY : e.clientY);
    onChange(Math.max(0, Math.min(100, Math.round(100 - ((y - r.top) / r.height) * 100))));
  }, [onChange, disabled]);

  useEffect(() => {
    const mv = (e) => { if (drag.current) { e.preventDefault(); calc(e); } };
    const up = () => { drag.current = false; };
    window.addEventListener("mousemove", mv); window.addEventListener("mouseup", up);
    window.addEventListener("touchmove", mv, { passive: false }); window.addEventListener("touchend", up);
    return () => { window.removeEventListener("mousemove", mv); window.removeEventListener("mouseup", up); window.removeEventListener("touchmove", mv); window.removeEventListener("touchend", up); };
  }, [calc]);

  const onKey = (e) => {
    if (disabled) return;
    const step = e.shiftKey ? 10 : 5;
    let next = null;
    if (e.key === "ArrowUp" || e.key === "ArrowRight") next = value + step;
    else if (e.key === "ArrowDown" || e.key === "ArrowLeft") next = value - step;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = 100;
    if (next !== null) { e.preventDefault(); onChange(Math.max(0, Math.min(100, next))); }
  };

  return (
    <div className="sc-slider-col" title={label} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "4px", minWidth: "68px", opacity: disabled ? 0.2 : 1 }}>
      <span style={{ fontSize: "20px", color }} aria-hidden="true">{icon}</span>
      <div className="sc-slider-track sc-focusable" ref={ref} role="slider" tabIndex={disabled ? -1 : 0} aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={value} onKeyDown={onKey}
        onMouseDown={(e) => { drag.current = true; calc(e); }} onTouchStart={(e) => { drag.current = true; calc(e); }}
        style={{ width: "28px", height: "130px", background: "#0d0d0d", borderRadius: "14px", position: "relative", cursor: disabled ? "not-allowed" : "ns-resize", border: `1px solid ${value > 0 ? color + "55" : "#2a2a2a"}`, touchAction: "none" }}>
        <div style={{ position: "absolute", bottom: "3px", left: "3px", right: "3px", height: `calc(${value}% - 6px)`, minHeight: 0, background: `linear-gradient(to top, ${color}18, ${color}88)`, borderRadius: "12px", transition: drag.current ? "none" : "height .35s ease" }} />
        <div style={{ position: "absolute", left: "50%", bottom: `calc(${value}% - 10px)`, transform: "translateX(-50%)", width: "20px", height: "20px", borderRadius: "50%", background: `radial-gradient(circle at 35% 35%, ${color}, ${color}66)`, border: "2px solid #070707", boxShadow: glow && value > 0 ? `0 0 12px ${color}55` : "none", transition: drag.current ? "none" : "bottom .35s ease, box-shadow .4s" }} />
      </div>
      <span style={{ fontFamily: "var(--mono)", fontSize: "18px", fontWeight: 600, color: value > 0 ? color : "#555", minWidth: "28px", textAlign: "center", fontVariantNumeric: "tabular-nums" }}>{value}</span>
    </div>
  );
}

// ── Small UI helpers ───────────────────────────────────────
function Hint({ children, color = "#9a9a9a", style }) {
  return (
    <div style={{ display: "flex", gap: "6px", alignItems: "flex-start", fontFamily: "var(--mono)", fontSize: "15px", lineHeight: 1.45, color, ...style }}>
      <span aria-hidden="true" style={{ flexShrink: 0, opacity: 0.8 }}>ⓘ</span>
      <span>{children}</span>
    </div>
  );
}

function UiLangToggle({ value, onChange, label }) {
  return (
    <div role="group" aria-label={label} title={label} style={{ display: "flex", borderRadius: "8px", overflow: "hidden", border: "1px solid #3a3a3a" }}>
      {["ru", "en"].map((k) => (
        <button key={k} className="sc-focusable" onClick={() => onChange(k)} aria-pressed={value === k}
          style={{ background: value === k ? "#2c2c2c" : "transparent", border: "none", padding: "4px 10px", cursor: "pointer", fontFamily: "var(--mono)", fontSize: "15px", fontWeight: value === k ? 700 : 400, color: value === k ? "#f0f0f0" : "#888", letterSpacing: "1px" }}>
          {k.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

const iconBtn = { background: "none", border: "1px solid #3a3a3a", borderRadius: "50%", width: "32px", height: "32px", color: "#bbb", cursor: "pointer", fontSize: "16px", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "var(--mono)" };
const serviceBtn = { background: "#151515", border: "1px solid #2a2a2a", borderRadius: "3px", padding: "6px 10px", cursor: "pointer", fontFamily: "var(--mono)", fontSize: "15px", color: "#bbb", letterSpacing: "1px" };

// ═══════════════════════════════════════════════════════════════
export default function App() {
  const [uiLang, setUiLangState] = useState(detectUiLang);
  const t = I18N[uiLang];
  const setUiLang = (k) => { setUiLangState(k); try { localStorage.setItem("codescent.uiLang", k); } catch (_) {} };
  useEffect(() => { document.documentElement.lang = uiLang; }, [uiLang]);

  const [sel, setSel] = useState(null);
  const [mode, setMode] = useState("sample");
  const [custom, setCustom] = useState("");
  const [overrides, setOverrides] = useState({});
  const [isDiffusing, setIsDiffusing] = useState(false);
  const [diffuseTimer, setDiffuseTimer] = useState(0);
  const [serialCfg, setSerialCfg] = useState({ baudRate: "115200" });
  const [serialCmd, setSerialCmd] = useState("");
  const [showCfg, setShowCfg] = useState(false);
  const [showOverlay, setShowOverlay] = useState(true);
  const [showHelp, setShowHelp] = useState(false);
  // Staff mode: hidden from visitors. Toggle by holding the CODE.scent logo
  // for 2 seconds (or Ctrl+Shift+S). Not persisted — resets on reload.
  const [staff, setStaff] = useState(false);
  const pressTimer = useRef(null);
  const startPress = () => { clearTimeout(pressTimer.current); pressTimer.current = setTimeout(() => setStaff((v) => { if (v) setShowCfg(false); return !v; }), 2000); };
  const endPress = () => clearTimeout(pressTimer.current);
  useEffect(() => {
    const onKey = (e) => { if (e.ctrlKey && e.shiftKey && (e.key === "S" || e.key === "s")) { e.preventDefault(); setStaff((v) => { if (v) setShowCfg(false); return !v; }); } };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const serialConn = useSerialConnection();
  const conn = serialConn;
  const isConnected = conn.status === CONN.connected;
  const errText = conn.error ? (t.err[conn.error] || conn.error) : "";

  const lang = sel ? LANGS[sel] : null;
  const langText = sel ? LANG_TEXT[uiLang][sel] : null;
  const isPython = sel === "python";
  const code = mode === "custom" && custom.trim() ? custom : lang?.sample || "";
  const analysis = useMemo(() => lang && code.trim() ? analyzeCode(code, lang, t.smell) : null, [code, sel, mode, uiLang]);
  const computed = useMemo(() => lang && analysis ? computeChannelValues(lang, analysis) : [], [lang, analysis]);

  const getVal = (chId) => overrides[chId] !== undefined ? overrides[chId] : (computed.find((c) => c.id === chId)?.value || 0);
  const smellVal = overrides[4] !== undefined ? overrides[4] : (isPython ? (analysis?.smellScore || 0) : 0);
  const hasOverrides = Object.keys(overrides).length > 0;

  const allChannels = useMemo(() => {
    if (!lang) return [];
    const chs = lang.channels.map((c) => ({ id: c.id, value: getVal(c.id) }));
    chs.push({ id: 4, value: smellVal });
    return chs.sort((a, b) => a.id - b.id);
  }, [lang, computed, overrides, smellVal]);

  const cmdStr = useMemo(() => {
    if (!allChannels.length) return "";
    const activeChannels = allChannels.filter((c) => c.value > 0);
    const enablePart = activeChannels.map((c) => `e ${c.id - 1}`).join("\n");
    const pwmPart = buildSerial(allChannels);
    return enablePart ? enablePart + "\n" + pwmPart : pwmPart;
  }, [allChannels]);

  // Send commands to device when diffusing
  const sendCmdRef = useRef(null);
  sendCmdRef.current = () => {
    if (!isDiffusing || !cmdStr || !isConnected) return;
    serialConn.write(cmdStr);
  };

  // Send once when diffusion starts or values change
  const prevCmdRef = useRef("");
  useEffect(() => {
    if (!isDiffusing || !cmdStr || !isConnected) return;
    if (cmdStr === prevCmdRef.current) return;
    prevCmdRef.current = cmdStr;
    sendCmdRef.current();
  }, [isDiffusing, cmdStr, isConnected]);

  // Periodic resend every 2s while diffusing (keep-alive)
  useEffect(() => {
    if (!isDiffusing || !isConnected) return;
    const iv = setInterval(() => sendCmdRef.current(), 2000);
    return () => clearInterval(iv);
  }, [isDiffusing, isConnected]);

  // Stop all channels on stop (always try, even if connection errored)
  const sendStop = useCallback(() => {
    try {
      const stopCmds = [0,1,2,3,4,5].map((c) => `p ${c} 0 0`).join("\n") + "\n" + [0,1,2,3,4,5].map((c) => `d ${c}`).join("\n");
      serialConn.write(stopCmds);
    } catch (_) {}
    prevCmdRef.current = "";
  }, []);

  const handleConnect = () => {
    if (conn.status === CONN.connected || conn.status === CONN.connecting) {
      if (isDiffusing) { sendStop(); setIsDiffusing(false); setDiffuseTimer(0); setOverrides({}); }
      serialConn.disconnect();
    } else {
      serialConn.connect(serialCfg);
    }
  };

  // Header chip: connect when offline; when online open settings instead of
  // disconnecting, so a visitor's stray tap can't drop the device link.
  const handleConnChip = () => {
    if (conn.status === CONN.connected || conn.status === CONN.connecting) setShowCfg(true);
    else serialConn.connect(serialCfg);
  };

  const DIFFUSE_DURATION = 10;

  const handleDiffuse = () => {
    if (!lang) return;
    if (isDiffusing) { sendStop(); setIsDiffusing(false); setDiffuseTimer(0); setOverrides({}); }
    else { setIsDiffusing(true); setDiffuseTimer(DIFFUSE_DURATION); }
  };

  // Countdown timer — auto-stop when reaches 0
  useEffect(() => {
    if (!isDiffusing || diffuseTimer <= 0) return;
    const tm = setTimeout(() => {
      const next = diffuseTimer - 1;
      if (next <= 0) { sendStop(); setIsDiffusing(false); setDiffuseTimer(0); setOverrides({}); setShowOverlay(true); }
      else setDiffuseTimer(next);
    }, 1000);
    return () => clearTimeout(tm);
  }, [isDiffusing, diffuseTimer, sendStop]);

  // Esc / Enter close dialogs
  useEffect(() => {
    if (!showOverlay && !showHelp) return;
    const onKey = (e) => {
      if (e.key === "Escape" || e.key === "Enter") { setShowOverlay(false); setShowHelp(false); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showOverlay, showHelp]);

  const selectLang = (k) => { if (isDiffusing) sendStop(); setIsDiffusing(false); setDiffuseTimer(0); setOverrides({}); setCustom(""); setMode("sample"); setSel(sel === k ? null : k); };

  const channelLabel = (icon, i) => `${icon} ${i + 1}`;

  return (
    <div style={{ "--mono": "'JetBrains Mono',ui-monospace,'Fira Code',monospace", "--serif": "'Cormorant Garamond','Georgia',serif", minHeight: "100vh", background: "#0c0c0c", color: "#e8e8e8", fontFamily: "var(--serif)" }}>
      <style>{`
        @font-face{font-family:'JetBrains Mono';font-style:normal;font-weight:100 800;src:url('./JetBrainsMono-VariableFont_wght.ttf') format('truetype')}
        @font-face{font-family:'JetBrains Mono';font-style:italic;font-weight:100 800;src:url('./JetBrainsMono-Italic-VariableFont_wght.ttf') format('truetype')}
        @font-face{font-family:'Cormorant Garamond';font-style:normal;font-weight:300 700;src:url('./CormorantGaramond-VariableFont_wght.ttf') format('truetype')}
        @font-face{font-family:'Cormorant Garamond';font-style:italic;font-weight:300 700;src:url('./CormorantGaramond-Italic-VariableFont_wght.ttf') format('truetype')}
        @keyframes pulse{0%,100%{opacity:1}50%{opacity:.25}}
        @keyframes fadeIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
        @keyframes glowBtn{0%,100%{box-shadow:0 0 10px var(--gc,transparent)}50%{box-shadow:0 0 25px var(--gc,transparent)}}
        @keyframes rise{0%{opacity:0;transform:translateY(0)}12%{opacity:.4}100%{opacity:0;transform:translateY(-60px) scale(.1)}}
        @keyframes nudge{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
        *{box-sizing:border-box;margin:0}::-webkit-scrollbar{width:3px;height:3px}::-webkit-scrollbar-thumb{background:#2a2a2a;border-radius:2px}textarea:focus,input:focus{outline:none}
        textarea::placeholder{color:#666}
        .sc-focusable:focus-visible,button:focus-visible{outline:2px solid #888;outline-offset:2px}
        @media(max-width:900px){
          .sc-header{flex-direction:column!important;align-items:flex-start!important;gap:10px!important}
          .sc-header-right{width:100%;justify-content:space-between!important;flex-wrap:wrap!important;gap:6px!important}
          .sc-main-grid{grid-template-columns:1fr!important}
          .sc-cfg-wrap{flex-direction:column!important;gap:8px!important;align-items:stretch!important}
          .sc-cfg-wrap input{width:100%!important;min-width:0!important;padding:10px!important}
          .sc-cfg-wrap button{padding:10px 16px!important;width:100%!important}
          .sc-slider-row{gap:6px!important}
          .sc-slider-col{min-width:48px!important}
          .sc-slider-track{height:100px!important;width:34px!important}
          .sc-serial-btns{flex-wrap:wrap!important}
          .sc-diffuse-btn>div{padding:18px!important}
        }
        @media(max-width:500px){
          .sc-lang-cards{grid-template-columns:1fr!important}
          .sc-slider-track{height:80px!important}
        }
      `}</style>

      {/* HEADER */}
      <header className="sc-header" style={{ padding: "16px 16px 0", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h1 onMouseDown={startPress} onMouseUp={endPress} onMouseLeave={endPress} onTouchStart={startPress} onTouchEnd={endPress} onContextMenu={(e) => e.preventDefault()} style={{ userSelect: "none", WebkitUserSelect: "none", WebkitTouchCallout: "none",  fontFamily: "var(--serif)", fontSize: "32px", fontWeight: 300, letterSpacing: "3px", color: lang ? lang.color : "#888", transition: "color .5s" }}>CODE.scent</h1>
          {staff && <button onClick={() => { setStaff(false); setShowCfg(false); }} style={{ ...serviceBtn, padding: "1px 6px", marginTop: "2px", color: "#e0c070", borderColor: "#c0a04066" }} title={t.staffOff}>● {t.staffOn} ✕</button>}
          <p style={{ fontFamily: "var(--mono)", fontSize: "15px", color: "#999", letterSpacing: "2.5px" }}>{t.tagline}</p>
        </div>
        <div className="sc-header-right" style={{ display: "flex", gap: "8px", alignItems: "center" }}>
          <UiLangToggle value={uiLang} onChange={setUiLang} label={t.langSwitch} />
          <div title={isDiffusing ? t.diffTitle.on : t.diffTitle.off} style={{ display: "flex", alignItems: "center", gap: "6px", padding: "4px 10px", borderRadius: "12px", background: isDiffusing ? (lang?.color || "#555") + "0e" : "#0a0a0a", border: `1px solid ${isDiffusing ? (lang?.color || "#555") + "40" : "#2a2a2a"}` }}>
            <div style={{ width: "7px", height: "7px", borderRadius: "50%", background: isDiffusing ? lang?.color : "#666", animation: isDiffusing ? "pulse 1.4s infinite" : "none" }} />
            <span style={{ fontFamily: "var(--mono)", fontSize: "15px", color: isDiffusing ? lang?.color : "#888", letterSpacing: "1px" }}>{isDiffusing ? t.diff.on : t.diff.off}</span>
          </div>
          <button className="sc-focusable" onClick={staff ? handleConnChip : undefined} title={errText || t.connTitle[conn.status]} aria-label={t.connTitle[conn.status]}
            style={{ cursor: staff ? "pointer" : "default",  display: "flex", alignItems: "center", gap: "6px", padding: "4px 10px", borderRadius: "12px", background: "#131313", border: `1px solid ${CONN_COLORS[conn.status]}66` }}>
            <div style={{ width: "7px", height: "7px", borderRadius: "50%", background: CONN_COLORS[conn.status], animation: conn.status === CONN.connecting ? "pulse 0.8s infinite" : "none" }} />
            <span style={{ fontFamily: "var(--mono)", fontSize: "15px", color: CONN_COLORS[conn.status], letterSpacing: "1px" }}>{t.conn[conn.status]}</span>
          </button>
          <div style={{ display: "flex", gap: "6px" }}>
            <button className="sc-focusable" onClick={() => setShowHelp(true)} style={iconBtn} title={t.help} aria-label={t.help}>?</button>
            {staff && <button className="sc-focusable" onClick={() => setShowCfg(!showCfg)} style={{ ...iconBtn, borderColor: showCfg ? "#888" : "#3a3a3a" }} title={t.settings} aria-label={t.settings} aria-expanded={showCfg}>⚙</button>}
            <button className="sc-focusable" onClick={() => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen(); }} style={{ ...iconBtn, fontSize: "14px" }} title={t.fullscreen} aria-label={t.fullscreen}>⛶</button>
          </div>
        </div>
      </header>

      {/* CONFIG */}
      {staff && showCfg && (
        <div style={{ margin: "10px 16px", padding: "12px", background: "#131313", border: "1px solid #282828", borderRadius: "6px", animation: "fadeIn .25s" }}>
          <div style={{ fontFamily: "var(--mono)", fontSize: "15px", color: "#ddd", letterSpacing: "1px", marginBottom: "8px" }}>⚙ {t.settings}</div>
          <div className="sc-cfg-wrap" style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "flex-end" }}>
            <label><div style={{ fontFamily: "var(--mono)", fontSize: "15px", color: "#bbb", marginBottom: "2px" }}>{t.baud}</div>
            <input value={serialCfg.baudRate} inputMode="numeric" onChange={(e) => setSerialCfg({ ...serialCfg, baudRate: e.target.value })} disabled={isConnected} style={{ background: "#151515", border: "1px solid #2a2a2a", borderRadius: "3px", padding: "6px 8px", color: "#ccc", fontFamily: "var(--mono)", fontSize: "15px", width: "110px", opacity: isConnected ? 0.4 : 1 }} /></label>
            <button onClick={handleConnect} style={{ background: isConnected ? "#0a1a0a" : "#0c0c0c", border: `2px solid ${CONN_COLORS[conn.status]}66`, borderRadius: "6px", padding: "8px 18px", cursor: "pointer", fontFamily: "var(--mono)", fontSize: "20px", fontWeight: 700, color: CONN_COLORS[conn.status], letterSpacing: "2px" }}>
              {conn.status === CONN.connecting ? "…" : isConnected ? t.disconnect : t.connect}
            </button>
          </div>
          {!isConnected && <Hint style={{ marginTop: "8px" }}>{t.connectHint} {t.baudHint}</Hint>}
          {errText && <div role="alert" style={{ fontFamily: "var(--mono)", fontSize: "15px", color: CONN_COLORS.error, marginTop: "6px" }}>⚠ {errText}</div>}

          <div style={{ marginTop: "8px", fontFamily: "var(--mono)", fontSize: "15px", color: "#999", padding: "5px", background: "#060606", borderRadius: "3px", wordBreak: "break-all", whiteSpace: "pre-wrap" }}>
            <span style={{ color: "#aaa" }}>{t.cmdLabel}:</span> {isDiffusing ? cmdStr.replace(/\n/g, " · ") : "—"}
          </div>

          {/* SERIAL DIAGNOSTIC LOG */}
          {serialConn.log.length > 0 && (
            <div style={{ marginTop: "8px", borderTop: "1px solid #282828", paddingTop: "8px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "4px" }}>
                <span style={{ fontFamily: "var(--mono)", fontSize: "15px", color: "#bbb", letterSpacing: "2px" }}>{t.serialLog}</span>
                <button onClick={serialConn.clearLog} style={{ ...serviceBtn, padding: "2px 6px", color: "#999" }}>{t.clear}</button>
              </div>
              <div style={{ maxHeight: "120px", overflowY: "auto", background: "#060606", borderRadius: "3px", padding: "4px 6px" }}>
                {serialConn.log.map((entry, i) => (
                  <div key={i} style={{ fontFamily: "var(--mono)", fontSize: "15px", lineHeight: "1.6", color: entry.dir === "tx" ? "#a08030" : entry.dir === "rx" ? "#30a040" : "#888" }}>
                    <span style={{ color: "#aaa", marginRight: "4px" }}>{new Date(entry.ts).toLocaleTimeString("en", { hour12: false, hour: "2-digit", minute: "2-digit", second: "2-digit" })}</span>
                    <span style={{ color: entry.dir === "tx" ? "#a08030" : entry.dir === "rx" ? "#30a040" : "#E04040", marginRight: "4px" }}>{entry.dir === "tx" ? "TX" : entry.dir === "rx" ? "RX" : "!!"}</span>
                    {entry.text}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SERIAL TEST CONTROLS */}
          {isConnected && (
            <div style={{ marginTop: "8px", display: "flex", flexDirection: "column", gap: "6px" }}>
              <div style={{ fontFamily: "var(--mono)", fontSize: "15px", color: "#999" }}>{t.testTitle}</div>
              <div className="sc-serial-btns" style={{ display: "flex", gap: "6px" }}>
                <button onClick={() => serialConn.write("h")} style={serviceBtn}>{t.help_}</button>
                <button onClick={() => serialConn.write("r")} style={serviceBtn}>{t.reset}</button>
                <button onClick={() => serialConn.write("f256")} style={{ ...serviceBtn, color: "#40c050" }}>{t.fan50}</button>
                <button onClick={() => serialConn.write("f511")} style={{ ...serviceBtn, color: "#40c050" }}>{t.fanMax}</button>
                <button onClick={() => serialConn.write("f000")} style={{ ...serviceBtn, color: "#40c050" }}>{t.fanOff}</button>
              </div>
              <div style={{ display: "flex", gap: "4px" }}>
                <input value={serialCmd} onChange={(e) => setSerialCmd(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && serialCmd.trim()) { serialConn.write(serialCmd.trim()); setSerialCmd(""); } }} placeholder={t.customCmd} style={{ flex: 1, minWidth: 0, background: "#151515", border: "1px solid #2a2a2a", borderRadius: "3px", padding: "4px 6px", color: "#bbb", fontFamily: "var(--mono)", fontSize: "18px" }} />
                <button onClick={() => { if (serialCmd.trim()) { serialConn.write(serialCmd.trim()); setSerialCmd(""); } }} style={serviceBtn}>{t.send}</button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* LANGUAGE CARDS */}
      <div style={{ padding: "12px 16px 0", fontFamily: "var(--mono)", fontSize: "15px", color: "#999", letterSpacing: "1px" }}>{t.pickLang}</div>
      <div className="sc-lang-cards" role="radiogroup" aria-label={t.pickLang} style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "6px", padding: "6px 16px 12px" }}>
        {Object.entries(LANGS).map(([k, l]) => {
          const on = sel === k;
          return (
            <button key={k} role="radio" aria-checked={on} onClick={() => selectLang(k)} style={{ background: on ? l.dim : "#0e0e0e", border: `1px solid ${on ? l.color + "66" : "#262626"}`, borderRadius: "7px", padding: "10px 8px", cursor: "pointer", textAlign: "left", transition: "all .3s", position: "relative", overflow: "hidden" }}>
              {on && <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: "2px", background: l.color }} />}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "4px" }}>
                <span style={{ fontFamily: "var(--mono)", fontSize: "20px", fontWeight: 500, color: on ? l.color : "#aaa" }}>{l.name}</span>
                <span style={{ fontFamily: "var(--mono)", fontSize: "15px", padding: "1px 5px", borderRadius: "3px", ...STATUS_STYLE[l.status] }}>{t.status[l.status]}</span>
              </div>
              <div style={{ fontFamily: "var(--mono)", fontSize: "15px", color: "#aaa", marginTop: "2px" }}>{l.year} · {t.channelsShort(l.channels.length)}</div>
              <div style={{ display: "flex", gap: "3px", marginTop: "4px" }}>{l.channels.map((c) => <span key={c.id} style={{ fontSize: "15px", color: on ? l.color : "#bbb", opacity: on ? 1 : .6 }}>{c.icon}</span>)}</div>
            </button>
          );
        })}
      </div>

      {/* MAIN */}
      {lang && (
        <div style={{ padding: "0 16px 60px", animation: "fadeIn .35s" }}>
          <div style={{ display: "flex", gap: "8px", alignItems: "baseline", marginBottom: "10px", flexWrap: "wrap" }}>
            <span className="sc-philosophy" style={{ fontFamily: "var(--serif)", fontSize: "20px", fontWeight: 300, fontStyle: "italic", color: "#aaa" }}>{langText.philosophy}</span>
            <span style={{ fontFamily: "var(--mono)", fontSize: "15px", color: "#999" }}>{langText.author}</span>
          </div>

          <div role="tablist" style={{ display: "flex", marginBottom: "6px" }}>
            {[{ k: "sample", l: t.modeSample(lang.ext) }, { k: "custom", l: t.modeCustom }].map((m) => (
              <button key={m.k} role="tab" aria-selected={mode === m.k} onClick={() => { setMode(m.k); setOverrides({}); }} style={{ background: mode === m.k ? lang.color + "18" : "#0e0e0e", border: `1px solid ${mode === m.k ? lang.color + "55" : "#2a2a2a"}`, borderRadius: m.k === "sample" ? "4px 0 0 4px" : "0 4px 4px 0", padding: "6px 14px", cursor: "pointer", fontFamily: "var(--mono)", fontSize: "20px", color: mode === m.k ? lang.color : "#999" }}>{m.l}</button>
            ))}
          </div>
          <Hint style={{ marginBottom: "10px" }}>{mode === "sample" ? t.modeHintSample : t.modeHintCustom}</Hint>

          <div className="sc-main-grid" style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: "12px" }}>
            {/* LEFT */}
            <div style={{ display: "flex", flexDirection: "column", gap: "10px", minWidth: 0 }}>
              {mode === "sample" ? (
                <pre className="sc-code-pre" style={{ background: "#111", border: `1px solid ${lang.color}22`, borderRadius: "6px", padding: "11px", fontFamily: "var(--mono)", fontSize: "15px", lineHeight: "1.6", color: "#aaa", overflowX: "auto", overflowY: "auto", maxHeight: "260px", margin: 0, position: "relative" }}>
                  <span style={{ position: "absolute", top: "4px", right: "8px", fontSize: "15px", color: lang.color + "66", letterSpacing: "1.5px" }}>{lang.ext}</span>
                  {lang.sample}
                </pre>
              ) : (
                <div style={{ position: "relative" }}>
                  <textarea value={custom} onChange={(e) => { setCustom(e.target.value); setOverrides({}); }} placeholder={t.placeholder(lang.name)} spellCheck={false} autoFocus aria-label={t.modeCustom}
                    style={{ width: "100%", minHeight: "260px", resize: "vertical", background: "#111", border: `1px solid ${lang.color}44`, borderRadius: "6px", padding: "11px", fontFamily: "var(--mono)", fontSize: "15px", lineHeight: "1.6", color: "#ccc", whiteSpace: "pre", tabSize: 4 }} />
                  {custom.trim() && <span style={{ position: "absolute", top: "4px", right: "8px", fontFamily: "var(--mono)", fontSize: "15px", color: lang.color + "88" }}>{t.lines(custom.split("\n").filter((l) => l.trim()).length)}</span>}
                </div>
              )}

              {isPython && analysis && analysis.smells.length > 0 && (
                <div className="sc-smell-panel" style={{ animation: "fadeIn .25s", background: "#0f0707", border: `1px solid ${SMELL_CHANNEL.color}33`, borderRadius: "5px", padding: "8px" }}>
                  <div style={{ fontFamily: "var(--mono)", fontSize: "15px", color: SMELL_CHANNEL.color, letterSpacing: "2px", marginBottom: "2px" }}>{t.smellTitle(analysis.smellScore)}</div>
                  <div style={{ fontFamily: "var(--mono)", fontSize: "15px", color: "#999", marginBottom: "4px" }}>{t.smellIntro}</div>
                  {analysis.smells.map((s, i) => (
                    <div key={i} style={{ display: "flex", gap: "6px", alignItems: "baseline", padding: "3px 0" }}>
                      <span style={{ fontFamily: "var(--mono)", fontSize: "20px", color: SMELL_CHANNEL.color, minWidth: "28px", textAlign: "right" }}>+{s.weight}%</span>
                      <span style={{ fontFamily: "var(--mono)", fontSize: "20px", color: "#bbb", lineHeight: "1.4" }}>{s.text}</span>
                    </div>
                  ))}
                </div>
              )}
              {isPython && analysis && analysis.smells.length === 0 && (
                <div style={{ fontFamily: "var(--mono)", fontSize: "15px", color: "#70c080", padding: "6px 8px", background: "#081208", borderRadius: "4px", border: "1px solid #1a3a1a" }}>{t.clean}</div>
              )}
            </div>

            {/* RIGHT: MIXER */}
            <div className="sc-mixer" style={{ background: "#111", border: `1px solid ${lang.color}22`, borderRadius: "7px", padding: "12px", display: "flex", flexDirection: "column", gap: "10px" }}>
              <div style={{ fontFamily: "var(--mono)", fontSize: "15px", color: "#bbb", letterSpacing: "2px", textAlign: "center" }}>{t.mixer(lang.name.toUpperCase())}</div>

              <div className="sc-slider-row" style={{ display: "flex", justifyContent: "center", gap: "6px", position: "relative" }}>
                {isDiffusing && <div style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "hidden" }}>{Array.from({ length: 6 }).map((_, i) => <div key={i} style={{ position: "absolute", bottom: 0, left: `${8 + Math.random() * 84}%`, width: "3px", height: "3px", borderRadius: "50%", background: lang.color, opacity: 0, animation: `rise 2s ease-out ${i * .35}s infinite`, filter: "blur(1px)" }} />)}</div>}
                {lang.channels.map((ch, i) => (
                  <VSlider key={ch.id} value={getVal(ch.id)} onChange={(v) => setOverrides((p) => ({ ...p, [ch.id]: v }))} color={lang.color} icon={ch.icon} glow={isDiffusing} label={channelLabel(ch.icon, i)} />
                ))}
                <div style={{ width: "1px", background: "#333", margin: "20px 2px", alignSelf: "stretch" }} />
                <VSlider value={smellVal} onChange={(v) => setOverrides((p) => ({ ...p, 4: v }))} color={SMELL_CHANNEL.color} icon={SMELL_CHANNEL.icon} glow={isDiffusing && smellVal > 15} label={t.smellTitle(smellVal)} />
              </div>

              <Hint>{t.mixerHint}{!isPython && <><br />{t.smellPythonOnly}</>}</Hint>
              {hasOverrides && !isDiffusing && (
                <button onClick={() => setOverrides({})} style={{ ...serviceBtn, alignSelf: "center", color: lang.color, borderColor: lang.color + "44" }}>{t.resetAuto}</button>
              )}

              {!isConnected && (
                <div role="status" style={{ display: "flex", flexDirection: "column", gap: "6px", padding: "8px", background: "#1a1408", border: "1px solid #c0a04055", borderRadius: "5px" }}>
                  <span style={{ fontFamily: "var(--mono)", fontSize: "15px", color: "#e0c070", lineHeight: 1.4 }}>⚠ {staff ? (errText || t.notConnected) : `${t.notConnected} ${t.askStaff}`}</span>
                  {staff && <button onClick={() => serialConn.connect(serialCfg)} disabled={conn.status === CONN.connecting} style={{ ...serviceBtn, alignSelf: "flex-start", color: "#e0c070", borderColor: "#c0a04066" }}>
                    {conn.status === CONN.connecting ? "…" : t.connectNow}
                  </button>}
                </div>
              )}

              <button className="sc-diffuse-btn" onClick={handleDiffuse} style={{ background: isDiffusing ? lang.color + "20" : lang.color + "15", border: `3px solid ${isDiffusing ? lang.color : lang.color + "60"}`, borderRadius: "10px", padding: "0", cursor: "pointer", fontFamily: "var(--mono)", fontSize: "22px", fontWeight: 700, color: isDiffusing ? "#fff" : lang.color, letterSpacing: "5px", transition: "all .4s", "--gc": isDiffusing ? lang.color + "40" : "transparent", animation: isDiffusing ? "glowBtn 2s infinite" : "none", position: "relative", overflow: "hidden" }}>
                {isDiffusing && <div style={{ position: "absolute", top: 0, left: 0, bottom: 0, width: `${(diffuseTimer / DIFFUSE_DURATION) * 100}%`, background: lang.color + "30", transition: "width 1s linear" }} />}
                <div style={{ position: "relative", padding: "18px 24px", display: "flex", alignItems: "center", justifyContent: "center", gap: "10px" }}>
                  <span>{isDiffusing ? t.stop : t.diffuse}</span>
                  {isDiffusing && <span style={{ fontSize: "18px", opacity: 0.8, fontVariantNumeric: "tabular-nums", minWidth: "22px" }}>{diffuseTimer}s</span>}
                </div>
              </button>
              <div style={{ fontFamily: "var(--mono)", fontSize: "15px", color: "#888", textAlign: "center" }}>{t.diffuseHint(DIFFUSE_DURATION)}</div>

            </div>
          </div>

        </div>
      )}

      {/* EMPTY */}
      {!lang && (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "32px 16px 44px", animation: "fadeIn .5s" }}>
          <p style={{ fontFamily: "var(--mono)", fontSize: "18px", color: "#ccc", textAlign: "center", marginBottom: "24px", animation: "nudge 2.4s ease-in-out infinite" }}>{t.emptyCta}</p>
          <p style={{ fontFamily: "var(--serif)", fontSize: "20px", fontWeight: 300, color: "#888", fontStyle: "italic", textAlign: "center", lineHeight: "1.9" }}>
            {t.emptyLine1}<br />{t.emptyLine2}
          </p>
          <p style={{ fontFamily: "var(--mono)", fontSize: "15px", color: "#888", letterSpacing: "4px", marginTop: "14px" }}>PYTHON · FORTRAN I · COBOL</p>
          <div style={{ display: "flex", gap: "4px", marginTop: "28px" }}>
            {[LANGS.python.color, LANGS.python.color, LANGS.fortran.color, SMELL_CHANNEL.color, LANGS.cobol.color, LANGS.cobol.color].map((c, i) => (
              <div key={i} style={{ width: "22px", height: "3px", background: c, opacity: 0.2, borderRadius: "1px" }} />
            ))}
          </div>
        </div>
      )}

      {/* START OVERLAY */}
      {showOverlay && (
        <div style={{ position: "fixed", inset: 0, zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "none", animation: "fadeIn .3s", padding: "16px" }}>
          <div role="dialog" aria-modal="false" style={{ background: "#1a1a1a", border: "1px solid #333", borderRadius: "12px", padding: "24px 28px 28px", maxWidth: "380px", textAlign: "center", pointerEvents: "auto", boxShadow: "0 8px 32px rgba(0,0,0,0.6)" }}>
            <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "4px" }}>
              <UiLangToggle value={uiLang} onChange={setUiLang} label={t.langSwitch} />
            </div>
            <div style={{ fontSize: "48px", marginBottom: "16px" }} aria-hidden="true">&#x1F4C7;</div>
            <p style={{ fontFamily: "var(--serif)", fontSize: "22px", color: "#e8e8e8", lineHeight: 1.5, marginBottom: "24px" }}>
              {t.overlayText}
            </p>
            <button autoFocus onClick={() => setShowOverlay(false)} style={{ background: "#222", border: "2px solid #555", borderRadius: "8px", padding: "12px 48px", cursor: "pointer", fontFamily: "var(--mono)", fontSize: "20px", fontWeight: 700, color: "#e8e8e8", letterSpacing: "3px", transition: "all .2s" }}
              onMouseEnter={(e) => { e.currentTarget.style.background = "#333"; e.currentTarget.style.borderColor = "#888"; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = "#222"; e.currentTarget.style.borderColor = "#555"; }}>
              {t.ok}
            </button>
          </div>
        </div>
      )}

      {/* HELP */}
      {showHelp && (
        <div onClick={() => setShowHelp(false)} style={{ position: "fixed", inset: 0, zIndex: 10000, background: "rgba(0,0,0,0.7)", display: "flex", alignItems: "center", justifyContent: "center", padding: "16px", animation: "fadeIn .25s" }}>
          <div role="dialog" aria-modal="true" aria-label={t.help} onClick={(e) => e.stopPropagation()} style={{ background: "#161616", border: "1px solid #333", borderRadius: "12px", padding: "22px", maxWidth: "560px", width: "100%", maxHeight: "90vh", overflowY: "auto", boxShadow: "0 8px 32px rgba(0,0,0,0.6)" }}>
            <h2 style={{ fontFamily: "var(--serif)", fontSize: "28px", fontWeight: 400, marginBottom: "14px" }}>{t.help}</h2>
            <ol style={{ paddingLeft: "0", listStyle: "none", display: "flex", flexDirection: "column", gap: "10px" }}>
              {t.helpSteps.map((s, i) => (
                <li key={i} style={{ display: "flex", gap: "10px", fontFamily: "var(--mono)", fontSize: "15px", lineHeight: 1.5, color: "#ccc" }}>
                  <span style={{ flexShrink: 0, width: "24px", height: "24px", borderRadius: "50%", border: "1px solid #555", display: "flex", alignItems: "center", justifyContent: "center", color: "#eee" }}>{i + 1}</span>
                  <span>{s}</span>
                </li>
              ))}
            </ol>
            <div style={{ fontFamily: "var(--mono)", fontSize: "15px", color: "#999", letterSpacing: "2px", margin: "18px 0 8px" }}>{t.legendTitle.toUpperCase()}</div>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {t.legend.map(([sym, txt], i) => (
                <div key={i} style={{ display: "flex", gap: "10px", fontFamily: "var(--mono)", fontSize: "15px", lineHeight: 1.5, color: "#bbb" }}>
                  <span style={{ flexShrink: 0, minWidth: "40px", textAlign: "center", color: "#eee" }}>{sym}</span>
                  <span>{txt}</span>
                </div>
              ))}
            </div>
            <div style={{ textAlign: "center", marginTop: "20px" }}>
              <button autoFocus onClick={() => setShowHelp(false)} style={{ background: "#222", border: "2px solid #555", borderRadius: "8px", padding: "10px 36px", cursor: "pointer", fontFamily: "var(--mono)", fontSize: "18px", fontWeight: 700, color: "#e8e8e8", letterSpacing: "3px" }}>{t.close}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
