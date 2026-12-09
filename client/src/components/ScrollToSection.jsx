
import { useEffect } from "react";
import { useLocation } from "react-router-dom";

export default function ScrollToSection() {
  const location = useLocation();

  useEffect(() => {
    if (!location.hash) return;

    const id = location.hash.substring(1);
    let attempts = 0;
    let timer;

    const scrollToElement = () => {
      const element = document.getElementById(id);

      if (element) {
        element.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      } else if (attempts < 30) {
        attempts++;
        timer = setTimeout(scrollToElement, 100);
      }
    };

    timer = setTimeout(scrollToElement, 100);

    return () => clearTimeout(timer);
  }, [location.pathname, location.search, location.hash]);

  return null;
}
