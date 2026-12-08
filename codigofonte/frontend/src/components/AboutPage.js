import React from 'react';
import './AboutPage.css';

const AboutPage = () => {
  const teamMembers = [
    {
      id: 'matheus-estrela',
      name: 'Matheus Estrela',
      role: 'Desenvolvedor',
      photo: 'https://github.com/MatheusEstrela-dev.png',
      linkedin: 'https://www.linkedin.com/in/matheus-estrela-32072a104/',
      github: 'https://github.com/MatheusEstrela-dev',
      instagram: 'https://www.instagram.com/matheus_estrela'
    },
    {
      id: 'arthur-isidorio',
      name: 'Arthur Isidório',
      role: 'Desenvolvedor',
      photo: 'https://github.com/ArthurFilgueira.png',
      linkedin: 'https://www.linkedin.com/in/arthur-isidorio-6225aa295/',
      github: 'https://github.com/ArthurFilgueira',
      instagram: 'https://www.instagram.com/arthur.isidorio1?igsh=bWJuaDl3dXUyNGMy'
    },
    {
      id: 'yuji-ohashi',
      name: 'Yuji Ohashi',
      role: 'Desenvolvedor',
      photo: 'https://github.com/OhasiYuji.png',
      linkedin: 'https://www.linkedin.com/in/yujiabico/',
      github: 'https://github.com/OhasiYuji',
      instagram: 'https://www.instagram.com/og.ohashi/?igsh=MWhrZGoxZmhhcnNk'
    },
    {
      id: 'matheus-vinicio',
      name: 'Matheus Vinício',
      role: 'Desenvolvedor',
      photo: 'https://github.com/MatheusVinicio.png',
      linkedin: 'https://www.linkedin.com/in/matheusvinicio/',
      github: 'https://github.com/MatheusVinicio',
      instagram: 'https://www.instagram.com/matheus_vinicosta?igsh=YW82dzJoZzZqa2Rn'
    },
    {
      id: 'gabriel-brasil',
      name: 'Gabriel Brasil',
      role: 'Desenvolvedor',
      photo: 'https://github.com/GabrielGBrasil.png',
      linkedin: 'https://www.linkedin.com/in/gabriel-brasil/',
      github: 'https://github.com/GabrielGBrasil',
      instagram: 'https://www.instagram.com/gabrielgbrasil?igsh=MWQwcDhrOHhxMWtrZw=='
    },
    {
      id: 'gabriel-nakazato',
      name: 'Gabriel Nakazato',
      role: 'Desenvolvedor',
      photo: 'https://github.com/Gabriel-Nakazato.png',
      linkedin: 'https://www.linkedin.com/in/gabriel-nakazato/',
      github: 'https://github.com/Gabriel-Nakazato',
      instagram: 'https://www.instagram.com/gabrielnakazato?igsh=MTc4MWRydGt1MGRwMA=='
    }
  ];

  const getInitials = (name) => {
    return name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="about-page">
      <div className="about-header">
        <h1 className="about-title">🥚 Easter Egg</h1>
      </div>

      <div className="about-content">
        {/* Seção da Equipe */}
        <div className="team-section">
          <h2 className="section-title">👥 Nossa Equipe</h2>

          <div className="team-grid">
            {teamMembers.map((member) => (
              <div key={member.id} className="member-card">
                <div className="member-header">
                  <div className="photo-container">
                    <img
                      src={member.photo}
                      alt={member.name}
                      className="member-photo"
                      onError={(e) => {
                        e.target.style.display = 'none';
                        e.target.nextSibling.style.display = 'flex';
                      }}
                    />
                    <div className="avatar-fallback" style={{ display: 'none' }}>
                      {getInitials(member.name)}
                    </div>
                  </div>
                  <div className="member-info">
                    <h3 className="member-name">{member.name}</h3>
                    <p className="member-role">{member.role}</p>
                  </div>
                </div>

                <div className="social-links">
                  <a
                    href={member.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="social-button linkedin-button"
                  >
                    💼 LinkedIn
                  </a>
                  <a
                    href={member.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="social-button github-button"
                  >
                    💻 GitHub
                  </a>
                  <a
                    href={member.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="social-button instagram-button"
                  >
                    📸 Instagram
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="footer-card">
          <h3 className="footer-title">💡 Desenvolvido com ❤️</h3>
          <p className="footer-text">
            React • React Native • Expo • TypeScript • MongoDB • FastAPI • GraphQL
          </p>
          <p className="footer-version">
            Versão 1.0.0 • Novembro 2025
          </p>
        </div>
      </div>
    </div>
  );
};

export default AboutPage;
