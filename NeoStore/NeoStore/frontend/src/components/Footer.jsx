import React from 'react';

function Footer() {
  return (
    <footer>
      <p>&copy; {new Date().getFullYear()} NeoStore-Pro. Todos los derechos reservados.</p>
      <div className="social-links">
        <a href="#facebook" aria-label="Facebook"><i className="fab fa-facebook"></i></a>
        <a href="#twitter" aria-label="Twitter"><i className="fab fa-twitter"></i></a>
        <a href="#instagram" aria-label="Instagram"><i className="fab fa-instagram"></i></a>
      </div>
    </footer>
  );
}

export default Footer;
