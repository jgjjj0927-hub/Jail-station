import React, { useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Activity, ArrowDownToLine, AudioLines, Blocks, Box, Cable, Check,
  ChevronRight, CircleHelp, CloudDownload, Cpu, File, FileCog, Folder,
  HardDrive, LayoutDashboard, Menu, Monitor, Palette, Radio, RefreshCw,
  Save, Settings, ShieldCheck, Smartphone, Sparkles, Terminal, Upload,
  Wifi, X
} from "lucide-react";
import "./style.css";

const nav = [
  ["Обзор", LayoutDashboard], ["Мордашки", Palette], ["Прошивки", Cpu],
  ["Файлы", Folder], ["Подключение", Cable], ["Настройки", Settings]
];

const DEVICE_MODELS = {
  alice: [
    "Станция Лайт (1-е поколение)",
    "Станция Лайт 2 с часами", "Станция Лайт 2 без часов",
    "Станция Макс", "Станция Макс с Zigbee",
    "Станция Мини (1-е поколение)",
    "Станция Мини 2 с часами", "Станция Мини 2 без часов",
    "Станция Мини 3", "Станция Мини 3 Про",
    "Станция Миди", "Станция 2", "Станция 3", "Станция Стрит",
    "Станция Дуо Макс", "Станция BORK", "Станция первого поколения"
  ],
  marusya: [
    "VK Капсула", "VK Капсула Мини", "VK Капсула Нео",
    "VK Капсула Про", "Prestigio SmartVoice", "Mi Smart Speaker"
  ]
};

const FAQ_ITEMS = [
  { q: "Как выбрать свою колонку?", a: "В верхней части страницы выберите помощника — Алиса или Маруся — затем точную модель. Профиль модели меняет справочную информацию в интерфейсе. Он не означает, что управление этой колонкой уже поддерживается." },
  { q: "Можно ли открыть сайт на телефоне?", a: "Да. Интерфейс адаптирован под узкий экран. Для открытия с телефона и компьютера в одной Wi-Fi сети запустите сайт на компьютере с параметром --host 0.0.0.0, затем откройте на телефоне локальный IP компьютера и порт Vite, например http://192.168.1.20:5173. Адрес 127.0.0.1 на телефоне указывает на сам телефон." },
  { q: "Как подключить Bridge с телефона?", a: "Если Bridge запущен на компьютере, введите в поле подключения IP компьютера в локальной сети и порт Bridge, например http://192.168.1.20:8765. Телефон и компьютер должны быть в одной Wi-Fi сети. Если Bridge запущен прямо на телефоне, используйте адрес, который показывает сам Bridge. В этой версии Bridge ещё не поставляется, поэтому проверка подключения пока демонстрационная." },
  { q: "Почему DNS не открывает доступ к файлам и прошивке?", a: "DNS только сопоставляет имя узла с IP-адресом. Он не предоставляет права доступа, файловый интерфейс или команды управления. Для этого нужен официальный или документированный интерфейс устройства." },
  { q: "Можно ли менять мордашки и текст прямо сейчас?", a: "Сейчас можно выбрать оформление и посмотреть текст в предпросмотре. Изменения не отправляются на колонку и не сохраняются в её памяти." },
  { q: "Почему прошивки и файловый менеджер отключены?", a: "Для таких операций необходимы проверка модели и версии, подтверждённый интерфейс производителя, резервное копирование и безопасное восстановление. Пока эти условия не реализованы, запись и изменение системных файлов отключены." },
  { q: "Какие модели Маруси есть в списке?", a: "Добавлены VK Капсула, VK Капсула Мини, VK Капсула Нео, VK Капсула Про, Prestigio SmartVoice и Mi Smart Speaker. Для Капсулы Про предусмотрен отдельный профиль: у неё другой экран и набор аппаратных функций. Наличие модели в меню не означает, что управление через Bridge уже поддерживается." },
  { q: "Почему у каждой модели свой профиль?", a: "Настройки интерфейса и предпросмотра хранятся отдельно для каждой выбранной модели. Это предотвращает перенос выбранной мордашки и текста на другой профиль. Аппаратная совместимость проверяется отдельно и пока не заявлена." },
  { q: "Можно ли подписывать прошивки слитым сертификатом?", a: "Нет. Проект не использует чужие или утёкшие закрытые ключи и не обходит проверку подписи производителя. Можно работать только с официально подписанными файлами и документированными способами обновления." },
  { q: "Как открыть проект на телефоне?", a: "Запустите проект на компьютере командой npm run dev -- --host 0.0.0.0. Подключите телефон к той же Wi-Fi сети, узнайте локальный IP компьютера и откройте на телефоне адрес http://IP-КОМПЬЮТЕРА:5173. Не используйте 127.0.0.1: на телефоне это адрес самого телефона. Для доступа через интернет dev-сервер не предназначен." }
];

function App() {
  const [section, setSection] = useState("Обзор");
  const [device, setDevice] = useState(() => localStorage.getItem("js-device") === "marusya" ? "marusya" : "alice");
  const [modelsByDevice, setModelsByDevice] = useState(() => {
    try { return JSON.parse(localStorage.getItem("js-models") || "{}"); }
    catch { return {}; }
  });
  const [faceProfiles, setFaceProfiles] = useState(() => {
    try { return JSON.parse(localStorage.getItem("js-face-profiles") || "{}"); }
    catch { return {}; }
  });
  const [menuOpen, setMenuOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [bridgeAddress, setBridgeAddress] = useState(() => localStorage.getItem("js-bridge-address") || "http://127.0.0.1:8765");
  const [bridgeStatus, setBridgeStatus] = useState("Не подключён");

  const availableModels = DEVICE_MODELS[device];
  const model = modelsByDevice[device] || availableModels[0];
  const selectedModel = availableModels.includes(model) ? model : availableModels[0];
  const profileKey = `${device}:${selectedModel}`;
  const activeProfile = faceProfiles[profileKey] || {};
  const face = activeProfile.face || "cyber";
  const faceText = activeProfile.text ?? "ПРИВЕТ!";
  const setFace = (value) => setFaceProfiles(prev => ({...prev, [profileKey]: {...(prev[profileKey] || {}), face: value}}));
  const setFaceText = (value) => setFaceProfiles(prev => ({...prev, [profileKey]: {...(prev[profileKey] || {}), text: value}}));
  React.useEffect(() => {
    localStorage.setItem("js-device", device);
  }, [device]);
  React.useEffect(() => { localStorage.setItem("js-models", JSON.stringify(modelsByDevice)); }, [modelsByDevice]);
  React.useEffect(() => { localStorage.setItem("js-face-profiles", JSON.stringify(faceProfiles)); }, [faceProfiles]);
  React.useEffect(() => { localStorage.setItem("js-bridge-address", bridgeAddress); }, [bridgeAddress]);

  const deviceName = device === "alice" ? "Алиса" : "Маруся";
  const showNotice = (message) => {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 3200);
  };

  const testBridge = async () => {
    const normalizedAddress = bridgeAddress.trim().replace(/\/$/, "");
    if (!/^https?:\/\//i.test(normalizedAddress)) {
      setBridgeStatus("Некорректный адрес");
      showNotice("Укажите полный адрес сервиса, начиная с http:// или https://");
      return;
    }
    setBridgeStatus("Проверка…");
    try {
      const response = await fetch(`${normalizedAddress}/health`, {
        method: "GET", mode: "cors", signal: AbortSignal.timeout(5000)
      });
      if (!response.ok) throw new Error("Сервис вернул ошибку");
      setBridgeStatus("Подключён");
      showNotice("Локальный Bridge доступен.");
    } catch {
      setBridgeStatus("Не подключён");
      showNotice("Bridge не найден. Локальный сервис пока не установлен или недоступен.");
    }
  };

  const title = useMemo(() => ({
    "Обзор": "Панель управления",
    "Мордашки": "Студия мордашек",
    "Прошивки": "Менеджер прошивок",
    "Файлы": "Файловый менеджер",
    "Подключение": "Подключение устройства",
    "Настройки": "Настройки проекта",
    "FAQ": "Справка и инструкции"
  }[section]), [section]);

  return <div className="app-shell">
    <aside className={`sidebar ${menuOpen ? "open" : ""}`}>
      <div className="brand">
        <div className="brand-mark"><AudioLines size={22}/></div>
        <div><div className="brand-name">JAILBREAK<span> STUDIO</span></div><div className="brand-sub">ЛАБОРАТОРИЯ УСТРОЙСТВ</div></div>
        <button className="icon-btn close-menu" aria-label="Закрыть меню" onClick={() => setMenuOpen(false)}><X size={18}/></button>
      </div>
      <div className="side-label">РАБОЧЕЕ ПРОСТРАНСТВО</div>
      <nav>{nav.map(([name, Icon]) => <button key={name}
        className={`nav-item ${section === name ? "active" : ""}`}
        onClick={() => {setSection(name); setMenuOpen(false);}}>
        <Icon size={18}/><span>{name}</span>{section === name && <ChevronRight size={15} className="nav-arrow"/>}
      </button>)}</nav>
      <div className="sidebar-bottom">
        <div className="local-card">
          <div className="local-icon"><ShieldCheck size={17}/></div>
          <div><b>Локальный режим</b><span>Профили хранятся в браузере</span></div>
          <span className="status-dot"/>
        </div>
        <button className={`faq-nav ${section === "FAQ" ? "active" : ""}`} onClick={() => {setSection("FAQ"); setMenuOpen(false);}}><CircleHelp size={17}/> FAQ и инструкции <ChevronRight size={14}/></button>
        <div className="version">JAILBREAK STUDIO <span>v0.3.0 · БЕТА</span></div>
      </div>
    </aside>

    <main className="main">
      <header className="topbar">
        <div className="top-left">
          <button className="icon-btn mobile-menu" aria-label="Открыть меню" onClick={() => setMenuOpen(true)}><Menu size={20}/></button>
          <div className="crumb">JAILBREAK STUDIO <span>/</span> <b>{section.toUpperCase()}</b></div>
        </div>
        <div className="top-right">
          <div className="connection-pill"><i/> {bridgeStatus}</div>
          <div className="avatar">JS</div>
        </div>
      </header>

      <div className="content">
        <div className="page-heading">
          <div><div className="eyebrow"><span className="eyebrow-line"/> ПАНЕЛЬ РАЗРАБОТКИ</div><h1>{title}</h1>
          <p>Инструменты настройки и обслуживания умных колонок.</p></div>
          <div className="device-switch">
            <span>УСТРОЙСТВО</span>
            <select value={device} onChange={e => setDevice(e.target.value)}>
              <option value="alice">Алиса</option><option value="marusya">Маруся</option>
            </select>
            <span>МОДЕЛЬ</span>
            <select value={selectedModel} onChange={e => setModelsByDevice(prev => ({...prev, [device]: e.target.value}))}>
              {availableModels.map(item => <option key={item} value={item}>{item}</option>)}
            </select>
          </div>
        </div>

        {section === "Обзор" && <Overview deviceName={deviceName} model={selectedModel}
          setSection={setSection} bridgeStatus={bridgeStatus} showNotice={showNotice}/>}
        {section === "FAQ" && <FAQ/>}
        {section === "Мордашки" && <Faces face={face} setFace={setFace} faceText={faceText}
          setFaceText={setFaceText} deviceName={deviceName} model={selectedModel} showNotice={showNotice}/>}
        {section === "Прошивки" && <Firmware deviceName={deviceName} model={selectedModel} showNotice={showNotice}/>}
        {section === "Файлы" && <Files showNotice={showNotice}/>}
        {section === "Подключение" && <Connection bridgeAddress={bridgeAddress}
          setBridgeAddress={setBridgeAddress} bridgeStatus={bridgeStatus} testBridge={testBridge}
          deviceName={deviceName} model={selectedModel} showNotice={showNotice}/>}
        {section === "Настройки" && <SettingsPage showNotice={showNotice}/>}
        <footer><span>© 2026 JAILBREAK STUDIO</span><span>СОЗДАНО С УПОРОМ НА ЛОКАЛЬНУЮ РАБОТУ</span></footer>
      </div>
    </main>
    {notice && <div className="toast"><Check size={17}/>{notice}</div>}
  </div>;
}

function SectionTitle({icon: Icon, title, description, action}) {
  return <div className="section-title"><div className="section-icon"><Icon size={18}/></div>
    <div><h2>{title}</h2><p>{description}</p></div>{action && <div className="section-action">{action}</div>}</div>;
}
function Overview({deviceName, model, setSection, bridgeStatus, showNotice}) {
  return <>
    <div className="hero-panel">
      <div className="hero-copy"><div className="hero-tag"><Sparkles size={14}/> ВАША ЛАБОРАТОРИЯ</div>
        <h2>Настраивайте.<br/><em>Исследуйте.</em> Создавайте.</h2>
        <p>Единое пространство для визуальной настройки, диагностики и обслуживания совместимых устройств.</p>
        <button className="primary-btn" onClick={() => setSection("Подключение")}>Настроить подключение <ChevronRight size={17}/></button>
      </div>
      <div className="hero-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/>
        <div className="speaker"><div className="speaker-face"><AudioLines size={36}/><span>◡</span></div><div className="speaker-grill"/></div>
        <div className="floating-chip chip-top"><Activity size={14}/> СИСТЕМА АКТИВНА</div>
        <div className="floating-chip chip-bottom"><Radio size={14}/> ЛОКАЛЬНЫЙ РЕЖИМ</div>
      </div>
    </div>

    <div className="stats-grid">
      <div className="stat-card"><div className="stat-icon cyan"><Radio size={18}/></div><span>ВЫБРАННОЕ УСТРОЙСТВО</span><b>{deviceName}</b><small>{model}</small></div>
      <div className="stat-card"><div className="stat-icon violet"><Wifi size={18}/></div><span>ЛОКАЛЬНОЕ ПОДКЛЮЧЕНИЕ</span><b>{bridgeStatus}</b><small>Через локальный Bridge</small></div>
      <div className="stat-card"><div className="stat-icon green"><ShieldCheck size={18}/></div><span>РЕЖИМ РАБОТЫ</span><b>Ожидание</b><small>Изменения не применялись</small></div>
    </div>

    <SectionTitle icon={Blocks} title="Инструменты студии" description="Выберите раздел для работы с устройством."/>
    <div className="tools-grid">
      <ToolCard icon={Palette} title="Мордашки" text="Выбор оформления и собственного текста." tag="ВИЗУАЛЬНОЕ" onClick={() => setSection("Мордашки")}/>
      <ToolCard icon={Cpu} title="Прошивки" text="Информация о версиях и проверка совместимости." tag="СИСТЕМА" onClick={() => setSection("Прошивки")}/>
      <ToolCard icon={Folder} title="Файлы" text="Работа с файлами через подключённый Bridge." tag="ХРАНИЛИЩЕ" onClick={() => setSection("Файлы")}/>
      <ToolCard icon={Cable} title="Подключение" text="Настройка связи с локальным устройством." tag="СЕТЬ" onClick={() => setSection("Подключение")}/>
    </div>
    <div className="notice-panel"><div className="notice-symbol"><CircleHelp size={20}/></div><div><b>Важно: пока это интерфейсная бета-версия</b><p>Экран уже работает, но операции с колонкой станут доступны после разработки локального Bridge и проверки API конкретных моделей. Никакие системные изменения сейчас не выполняются.</p></div></div>
  </>;
}
function ToolCard({icon: Icon, title, text, tag, onClick}) {
  return <button className="tool-card" onClick={onClick}><div className="tool-card-top"><div className="tool-icon"><Icon size={20}/></div><span>{tag}</span></div><b>{title}</b><p>{text}</p><div className="tool-open">Открыть <ChevronRight size={15}/></div></button>;
}
function Faces({face, setFace, faceText, setFaceText, deviceName, model, showNotice}) {
  const faces = [
    ["cyber","Кибер","◉‿◉"],["happy","Радость","^‿^"],["sleep","Сон","－ᴗ－"],["cool","Стиль","⌐■_■"],["love","Сердце","♥‿♥"],["robot","Робот","▣‿▣"]
  ];
  return <>
    <SectionTitle icon={Palette} title="Конструктор мордашек" description={`Отдельный профиль: ${deviceName} · ${model}. Настройки сохраняются для выбранной модели.`}/>
    <div className="face-layout">
      <div className="panel face-preview-panel"><div className="panel-head"><b>ПРЕДПРОСМОТР</b><span className="live-dot">● ЛОКАЛЬНО</span></div>
        <div className="face-preview"><div className="face-device"><div className="face-display"><span className="face-art">{faces.find(x=>x[0]===face)?.[2]}</span><span className="face-caption">{faceText || " "}</span></div></div></div>
        <div className="preview-meta"><span>ТЕКУЩАЯ ТЕМА</span><b>{faces.find(x=>x[0]===face)?.[1]}</b></div>
      </div>
      <div className="panel face-controls"><div className="panel-head"><b>ВЫБОР МОРДАШКИ</b><span>01 / 02</span></div>
        <div className="face-grid">{faces.map(([id,name,art])=><button key={id} onClick={()=>setFace(id)} className={`face-option ${face===id?"selected":""}`}><span>{art}</span><small>{name}</small>{face===id&&<Check size={14}/>}</button>)}</div>
        <label className="field-label" htmlFor="face-text">СВОЙ ТЕКСТ</label>
        <input id="face-text" className="text-input" maxLength={18} value={faceText} onChange={e=>setFaceText(e.target.value)} placeholder="Введите надпись…"/>
        <div className="field-hint">{faceText.length}/18 символов · Только предпросмотр</div>
        <button className="primary-btn full" onClick={()=>showNotice("Профиль этой модели сохранён в браузере. На колонку изменения пока не отправляются.")}><Save size={16}/> Сохранить настройки</button>
        <div className="safe-hint"><ShieldCheck size={15}/> Сначала проверим формат и совместимость дисплея.</div>
      </div>
    </div>
  </>;
}
function Firmware({deviceName, model, showNotice}) {
  return <>
    <SectionTitle icon={Cpu} title="Менеджер прошивок" description="Справочная информация. Запись прошивок отключена до проверки совместимости."/>
    <div className="panel firmware-banner"><div className="firmware-icon"><HardDrive size={28}/></div><div><span className="eyebrow">ЗАЩИТА УСТРОЙСТВА</span><h2>Сначала проверка — потом обновление</h2><p>Неподходящий образ может вывести устройство из строя. Здесь пока нет загрузки или установки прошивок.</p></div></div>
    <div className="two-col">
      <div className="panel"><div className="panel-head"><b>СВЕДЕНИЯ ОБ УСТРОЙСТВЕ</b><span className="muted">ОЖИДАНИЕ</span></div>
        <InfoRow label="Семейство" value={deviceName}/><InfoRow label="Модель" value={model}/><InfoRow label="Текущая версия" value="Нет данных"/><InfoRow label="Совместимость" value="Не проверена"/>
      </div>
      <div className="panel"><div className="panel-head"><b>ДЕЙСТВИЯ</b></div>
        <button className="secondary-btn full" onClick={()=>showNotice("Сначала подключите локальный Bridge и выберите точную модель.")}><RefreshCw size={16}/> Проверить устройство</button>
        <button className="secondary-btn full disabled" disabled><Upload size={16}/> Выбрать файл прошивки</button>
        <p className="small-note">Установка будет добавлена только после реализации проверки подписи, модели, источника и сценария восстановления.</p>
      </div>
    </div>
  </>;
}
function Files({showNotice}) {
  return <>
    <SectionTitle icon={Folder} title="Файловый менеджер" description="Локальные файлы проекта и доступные данные устройства."/>
    <div className="panel empty-state"><div className="empty-icon"><Folder size={30}/></div><h3>Файловое хранилище не подключено</h3><p>Для безопасного просмотра файлов нужен локальный Bridge с ограниченным доступом и разрешениями пользователя.</p><button className="secondary-btn" onClick={()=>showNotice("Подключение Bridge настраивается в разделе «Подключение».")}>Как подключить <ChevronRight size={16}/></button></div>
    <div className="panel file-rules"><ShieldCheck size={18}/><div><b>Безопасность файлов</b><p>Системные файлы не будут перезаписываться без резервной копии и проверки возможности восстановления.</p></div></div>
  </>;
}
function Connection({bridgeAddress,setBridgeAddress,bridgeStatus,testBridge,deviceName,model,showNotice}) {
  return <>
    <SectionTitle icon={Cable} title="Локальное подключение" description="Связь браузера с сервисом, запущенным на вашем устройстве."/>
    <div className="connection-layout">
      <div className="panel"><div className="panel-head"><b>ЛОКАЛЬНЫЙ BRIDGE</b><span className={bridgeStatus==="Подключён"?"live-dot":"muted"}>{bridgeStatus.toUpperCase()}</span></div>
        <div className="bridge-illustration"><div className="bridge-node"><Monitor size={24}/><span>БРАУЗЕР</span></div><div className="bridge-line"><i/></div><div className="bridge-node"><Terminal size={24}/><span>BRIDGE</span></div><div className="bridge-line"><i/></div><div className="bridge-node"><Radio size={24}/><span>КОЛОНКА</span></div></div>
        <label className="field-label" htmlFor="bridge-url">АДРЕС ЛОКАЛЬНОГО СЕРВИСА</label>
        <input id="bridge-url" className="text-input" value={bridgeAddress} onChange={e=>setBridgeAddress(e.target.value)}/>
        <button className="primary-btn full" onClick={testBridge}><Wifi size={16}/> Проверить соединение</button>
        <p className="small-note">На телефоне 127.0.0.1 означает сам телефон. Если Bridge работает на компьютере, укажите локальный IP компьютера. Сам Bridge в этой версии ещё не реализован.</p>
      </div>
      <div className="panel"><div className="panel-head"><b>ПАРАМЕТРЫ СЕАНСА</b></div>
        <InfoRow label="Выбранное устройство" value={deviceName}/><InfoRow label="Модель" value={model}/><InfoRow label="Способ связи" value="Локальная сеть"/><InfoRow label="Шифрование" value="Требуется для Bridge"/><InfoRow label="Разрешения" value="Не выданы"/>
        <div className="safe-hint"><ShieldCheck size={15}/> Подключайте только собственные устройства и доверенный локальный сервис.</div>
      </div>
    </div>
    <div className="notice-panel"><div className="notice-symbol"><CircleHelp size={20}/></div><div><b>Почему одного DNS недостаточно?</b><p>DNS лишь помогает направить имя узла на IP-адрес. Он не создаёт API колонки и не выдаёт права на изменение прошивки. Для управления нужен поддерживаемый локальный интерфейс.</p></div></div>
  </>;
}
function SettingsPage({showNotice}) {
  const resetSettings = () => {
    ["js-device", "js-model", "js-models", "js-face-profiles", "js-bridge-address"].forEach(key => localStorage.removeItem(key));
    window.location.reload();
  };
  return <>
    <SectionTitle icon={Settings} title="Настройки проекта" description="Параметры интерфейса и локальной работы."/>
    <div className="panel settings-list"><InfoRow label="Язык интерфейса" value="Русский"/><InfoRow label="Тема оформления" value="Чёрная · Неоновая"/><InfoRow label="Режим данных" value="Локальный"/><InfoRow label="Версия приложения" value="0.3.0 Бета"/></div>
    <button className="secondary-btn" onClick={resetSettings}>Очистить сохранённые настройки</button>
    <p className="small-note">Будут удалены выбранная модель, адрес Bridge и сохранённые профили мордашек в этом браузере.</p>
  </>;
}
function FAQ() {
  const [opened, setOpened] = useState(0);
  return <>
    <SectionTitle icon={CircleHelp} title="FAQ и инструкции" description="Нажмите на вопрос, чтобы открыть подробную инструкцию."/>
    <div className="faq-list">
      {FAQ_ITEMS.map((item, index) => <section className={`faq-item ${opened === index ? "open" : ""}`} key={item.q}>
        <button className="faq-question" aria-expanded={opened === index} onClick={() => setOpened(opened === index ? -1 : index)}>
          <span>{String(index + 1).padStart(2, "0")}</span><b>{item.q}</b><ChevronRight size={17}/>
        </button>
        {opened === index && <div className="faq-answer">{item.a}</div>}
      </section>)}
    </div>
    <div className="notice-panel"><div className="notice-symbol"><ShieldCheck size={20}/></div><div><b>Статус совместимости</b><p>Список моделей — это справочник выбора. Он не подтверждает наличие безопасного способа менять прошивку, системные файлы или экран конкретной колонки.</p></div></div>
  </>;
}
function InfoRow({label,value}) {return <div className="info-row"><span>{label}</span><b>{value}</b></div>}

createRoot(document.getElementById("root")).render(<App/>);
