const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gray-900 dark:bg-gray-800 text-white mt-auto relative z-10">
      <div className="container mx-auto px-4 py-2">
        {/* Copyright */}
        <div className="text-center">
          <p className="text-gray-400 dark:text-gray-500 text-xs">
            © {currentYear} Gestion Commerciale. Tous droits réservés.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

