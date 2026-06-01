import { Avatar } from "../../shared/components/Avatar";

export function ProfileView() {
  return (
    <section className="view active" aria-label="Профиль">
      <div className="profile-head">
        <Avatar label="М" large />
        <div>
          <h2>Мария Волкова</h2>
          <p>@maria · тестовый профиль основателя</p>
        </div>
        <button className="secondary-action" type="button">
          Редактировать
        </button>
      </div>
      <div className="profile-stats">
        <span>
          <strong>128</strong> друзей
        </span>
        <span>
          <strong>34</strong> поста
        </span>
        <span>
          <strong>19</strong> плейлистов
        </span>
      </div>
      <div className="profile-section">
        <h3>О проекте</h3>
        <p>Приватная социальная платформа для друзей: общение, лента, фото, видео, совместные просмотры и музыка.</p>
      </div>
    </section>
  );
}
