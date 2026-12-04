import Image from "next/image";
import Interaction from "./Interaction";
import company from "../data/company.json";

const links = [["Компания", "#company"], ["Услуги", "#services"], ["География", "#region"], ["Контакты", "#contact"]];
const officeMap = "https://www.google.com/maps/embed?origin=mfe&pb=!1m3!2m1!1s26+Bolshaya+Pecherskaya+Street+Nizhny+Novgorod!6i16!3m1!1sru!5m1!1sru";
const officeDirections = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(company.address)}`;

const regionRoutes = [
  "M231 151 C232 156 237 157 237 164 S270 170 289 168 C299 168 308 167 314 161 L323 143",
  "M311 163 C313 167 326 166 335 172 S341 179 351 182 C365 188 347 193 355 201 L367 222 Q366 244 384 259 C395 268 416 254 431 258 Q445 263 462 251 C475 244 482 241 493 247 L522 261 Q532 264 537 255 L547 263 Q558 278 568 274 L581 261 L623 262 L641 259",
  "M493 130 C502 139 522 131 515 147 C510 152 501 158 517 163 C533 166 535 169 530 181 Q544 195 572 202 C588 205 579 222 584 231 Q595 240 623 249 L641 259",
  "M693 143 L690 155 Q677 167 681 180 Q676 188 649 192 C627 195 631 204 646 211 Q658 217 644 222 C649 236 638 241 623 249 L641 259 Q676 279 714 301",
  "M384 259 Q390 267 379 277 C372 288 369 303 357 312 Q355 333 356 341 C345 358 337 370 329 384 L320 399"
];

function RegionFlow() {
  return (
    <svg className="region-flow" viewBox="0 0 900 600" aria-hidden="true" focusable="false">
      {regionRoutes.map((route, index) => (
        <g key={route} style={{animationDelay: `-${index * 1.12}s`}}>
          <path className="region-flow-base" d={route} />
          <path className="region-flow-pulse" d={route} pathLength="100" />
        </g>
      ))}
    </svg>
  );
}

function Illustration({name, alt = ""}: {name: string; alt?: string}) {
  return <Image className="scene-photo" src={`/illustrations/${name}.webp`} alt={alt} width={960} height={640} unoptimized loading="lazy" />;
}
function Brand() {
  return <a className="brand" href="#top" aria-label="ДСК Гранит, к началу"><span className="official-logo" aria-hidden="true" /></a>;
}
function Links() {return <>{links.map(([name,href])=><a key={href} href={href}>{name}</a>)}</>}
export default function Home() {
  const hasWebhook = Boolean(process.env.N8N_WEBHOOK_URL);
  return <main id="top">
    <Interaction/><div className="opening"><div className="terrain">
      <div className="road-artboard">
        <canvas className="road-crew" aria-hidden="true" />
        <ul className="route-flags" aria-label="ДСК Гранит в цифрах">
          {company.routeFlags.map(flag => (
            <li className="route-flag" key={flag.type}>
              <i className="road-light" aria-hidden="true" />
              <div className="flag-pane">
                <span className="flag-tab">{flag.type}</span>
                <strong>{flag.value}</strong>
                <small>{flag.note}</small>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div><header><div className="wrap header-inner"><Brand/><nav aria-label="Главное меню"><Links/></nav><a className="header-call" href={'tel:'+company.tel}>{company.phone}</a><details className="mobile-menu"><summary>Меню</summary><nav aria-label="Мобильное меню"><Links/></nav></details></div></header>
    <section className="hero"><div className="wrap hero-inner"><div className="hero-copy"><div className="eyebrow"><i/> НИЖЕГОРОДСКАЯ ОБЛАСТЬ</div><h1>Строим дороги <span className="hero-since">с 1991 года</span></h1><p className="hero-description">Ремонтируем и содержим дороги Нижегородской области.</p><div className="actions"><a className="primary" href="#contact">Запросить расчёт <span aria-hidden="true">↗</span></a><a className="textlink" href="#services">Наши услуги <span>↓</span></a></div></div></div></section>
    <section id="company" className="metrics"><div className="wrap metrics-inner">{company.metrics.map(([value,unit,label])=><div key={label}><strong>{value} <small>{unit}</small></strong><p>{label}</p></div>)}</div></section>
    </div><section className="paper section" id="services"><div className="wrap">
      <div className="service-heading">
        <h2>Наши услуги</h2>
        <p>Строим, ремонтируем и содержим дороги. Выпускаем асфальтобетон на своих заводах и проверяем качество в собственной лаборатории.</p>
      </div>
      <div className="service-list illustrated-services">
        {company.services.map(service => {
          const metric = company.routeFlags.find(flag => flag.serviceImage === service.image);
          const summaryLabel = [service.title, metric?.value, metric?.note.replace(/\s+/g, " "), service.highlight]
            .filter(Boolean)
            .join(". ");

          return (
            <details key={service.image}>
              <summary aria-label={summaryLabel}>
                <Illustration name={service.image} />
                <span className="service-copy">
                  {metric && (
                    <span className="service-metric">
                      <strong>{metric.value}</strong>
                      <span>{metric.note}</span>
                    </span>
                  )}
                  <strong className="service-title">{service.title}</strong>
                  {service.highlight && <span className="service-highlight">{service.highlight}</span>}
                  <span className="service-description">
                    {service.description}
                    {service.documentRequest && (
                      <a href={'mailto:' + company.email + '?subject=Запрос документов ДСК Гранит'}>
                        {service.documentRequest} ↗
                      </a>
                    )}
                  </span>
                </span>
                <b aria-hidden="true" />
              </summary>
            </details>
          );
        })}
      </div>
      <div className="service-cta">
        <p>Планируете дорожные работы?</p>
        <a className="primary" href="#contact">
          Запросить расчёт <span aria-hidden="true">↓</span>
        </a>
      </div>
    </div></section>
    <section id="region" className="region paper">
      <div className="region-band">
        <div className="wrap region-band-inner">
          <Brand />
          <h2>Дороги региона</h2>
        </div>
      </div>
      <div className="wrap region-layout">
        <div className="region-copy">
          <p>Содержим более 1 500 км региональных и межмуниципальных дорог в семи районах Нижегородской области.</p>
          <p>За один год выполнили работы более чем на 200 км дорог по нацпроекту «Безопасные и качественные автомобильные дороги». Работы сдали досрочно.</p>
          <a className="project-link" href="https://granit-dsk.ru/nashi-raboti1">Все объекты ↗</a>
        </div>
        <fieldset className="region-map">
          <legend className="region-map-legend">Районы Нижегородской области</legend>
          <div className="region-map-stage">
            <Image className="region-terrain" src="/region/terrain-cool.webp" alt="Рельефная схема районов" width={1536} height={1024} unoptimized loading="lazy" />
            <RegionFlow />
            {company.districts.map(district => (
              <label
                key={district.crest}
                className="region-marker"
                style={{left: `${district.x}%`, top: `${district.y}%`}}
                data-district={district.crest}
              >
                <input type="radio" name="region-district" aria-label={district.name} />
                <span className="region-crest">
                  <Image src={`/region/crests/${district.crest}.png`} alt="" width={54} height={62} unoptimized loading="lazy" />
                </span>
                <span className="region-marker-stem" aria-hidden="true" />
                <span className="region-marker-name" aria-hidden="true">
                  <span className="region-marker-plaque">{district.name}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      </div>
      <div className="wrap region-projects">
        <h3>Примеры работ</h3>
        <ul>
          {company.roadProjects.map(project => (
            <li key={project.url}>
              <a href={project.url}>
                <strong>{project.name} <span aria-hidden="true">↗</span></strong>
                <span>{project.detail}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
    <section className="partners section" id="partners">
      <div className="wrap partners-layout">
        <div className="partners-copy">
          <h2>Нам доверяют</h2>
          <p>Главное управление автомобильных дорог Нижегородской области (ГКУ НО «ГУАД») — наш основной заказчик дорожных работ.</p>
          <ul className="partner-logos" aria-label="Партнёры ДСК «Гранит»">
            {company.partners.map(partner => (
              <li key={partner.image} data-partner={partner.image}>
                <Image src={`/partners/${partner.image}.png`} alt={partner.name} width={225} height={124} unoptimized loading="lazy" />
              </li>
            ))}
          </ul>
        </div>
        <div className="partners-art" aria-hidden="true">
          <Image src="/partners/handshake.png" alt="" width={1320} height={660} unoptimized loading="lazy" />
          <span className="granit-symbol partners-symbol" />
        </div>
      </div>
    </section>
    <section className="office section" id="office">
      <div className="wrap office-layout">
        <div className="office-copy">
          <Image className="office-pin" src="/office/pin.png" alt="" width={247} height={440} unoptimized loading="lazy" />
          <h2>Как проехать</h2>
          <p>{company.address}, офис 905</p>
          <a className="project-link" href={officeDirections} target="_blank" rel="noopener noreferrer">Построить маршрут <span aria-hidden="true">↗</span></a>
        </div>
        <iframe className="office-map" src={officeMap} title="Офис ДСК «Гранит» на Google Maps" loading="lazy" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />
      </div>
    </section>
    <section id="contact" className="section contact"><div className="wrap split"><div><div className="eyebrow"><i/> КОНТАКТЫ</div><h2>Обсудим ваш объект</h2><p>{company.address}</p></div><div className="contacts"><a href={'tel:'+company.tel}>{company.phone}</a><a href={'mailto:'+company.email}>{company.email}</a>{hasWebhook ? <form action="/api/request" method="post"><label>Имя<input name="name" required maxLength={100}/></label><label>Контакт для ответа<input name="contact" required maxLength={180}/></label><label>Задача<textarea name="message" required maxLength={4000}/></label><button className="primary">Отправить заявку ↗</button></form> : <a className="primary" href={'mailto:'+company.email+'?subject=Заявка на дорожные работы'}>Написать о проекте ↗</a>}</div></div></section>
    <footer><div className="wrap"><Brand/><a href="https://granit-dsk.ru/vakansii">Вакансии ↗</a><a href="#top">Наверх ↑</a></div></footer>
  </main>;
}
