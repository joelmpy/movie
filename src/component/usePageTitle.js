import { useEffect } from "react";

function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | Movie` : "Movie : films et séries du moment";
  }, [title]);
}

export default usePageTitle;
