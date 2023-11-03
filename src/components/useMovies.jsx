import { useEffect, useState } from "react";

const KEY = "5c6fdf99";

export function useMovies(query, callback) {
  const [movies, setMovies] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [timer, setTimer] = useState(null);

  useEffect(() => {
    callback?.();
    const controller = new AbortController();
    const fetchMovies = async () => {
      try {
        setIsLoading(true);
        setError("");
        const res = await fetch(
          `http://www.omdbapi.com/?apikey=${KEY}&s=${query}`,
          { signal: controller.signal }
        );
        if (!res.ok)
          throw new Error("Something went wrong with fetching the movies");

        const data = await res.json();
        if (data.Response === "False")
          throw new Error("No movies with that title found");

        setMovies(data.Search);
        setError("");
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message);
        }
      } finally {
        setIsLoading(false);
      }
    };

    if (timer) {
      clearTimeout(timer);
    }

    const newTimer = setTimeout(() => {
      if (query) {
        fetchMovies();
      } else {
        setMovies([]);
        setError("");
      }
    }, 600);

    setTimer(newTimer);

    return () => {
      clearTimeout(newTimer);
      controller.abort();
    };
  }, [query]);

  return { movies, isLoading, error };
}
