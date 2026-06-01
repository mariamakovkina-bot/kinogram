import { useState } from "react";
import { mediaCollage, mediaItems } from "../../shared/data/mockData";

export function MediaView() {
  const [watchStatus, setWatchStatus] = useState("Комната еще не запущена.");

  function startWatchParty() {
    setWatchStatus("Комната запущена: можно звать друзей и синхронно смотреть фильм.");
  }

  return (
    <section className="view active" aria-label="Медиа">
      <div className="media-hero">
        <img src={mediaCollage} alt="Коллекция кино, сериалов и музыки" />
        <div>
          <span className="eyebrow">вечерний режим</span>
          <h2>Смотреть и слушать вместе</h2>
          <p>Подборки фильмов, сериалов, клипов и треков прямо рядом с чатами.</p>
          <button className="primary-action compact" type="button" onClick={startWatchParty}>
            {watchStatus.startsWith("Комната запущена") ? "Просмотр запущен" : "Запустить просмотр"}
          </button>
          <p className="inline-status">{watchStatus}</p>
        </div>
      </div>
      <div className="media-grid">
        {mediaItems.map((item) => (
          <article className="media-card" key={`${item.type}-${item.title}`}>
            <div className="media-thumb">{item.type}</div>
            <div>
              <h3>{item.title}</h3>
              <p>{item.meta}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
