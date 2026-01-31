import { useEffect, useMemo, useState } from "react";

const DEFAULTS = {
  typeSpeed: 90,
  deleteSpeed: 45,
  pauseDuration: 1200,
};

export default function useTypingText(words = [], reduceMotion = false, options = {}) {
  const settings = useMemo(() => ({ ...DEFAULTS, ...options }), [options]);
  const [displayed, setDisplayed] = useState("");
  const [wordIndex, setWordIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const wordsKey = useMemo(() => words.join("|"), [words]);

  useEffect(() => {
    if (reduceMotion) {
      setDisplayed(words[0] ?? "");
      return;
    }

    setDisplayed("");
    setWordIndex(0);
    setIsDeleting(false);
  }, [reduceMotion, wordsKey, words]);

  useEffect(() => {
    if (reduceMotion || words.length === 0) {
      return;
    }

    const currentWord = words[wordIndex % words.length];
    const isComplete = !isDeleting && displayed === currentWord;

    let timeout = settings.typeSpeed;
    if (isComplete) {
      timeout = settings.pauseDuration;
    } else if (isDeleting) {
      timeout = settings.deleteSpeed;
    }

    const handle = setTimeout(() => {
      if (isComplete) {
        setIsDeleting(true);
        return;
      }

      if (isDeleting) {
        const nextValue = currentWord.slice(0, Math.max(displayed.length - 1, 0));
        if (nextValue === "") {
          setIsDeleting(false);
          setWordIndex((prev) => (prev + 1) % words.length);
        }
        setDisplayed(nextValue);
        return;
      }

      setDisplayed(currentWord.slice(0, displayed.length + 1));
    }, timeout);

    return () => clearTimeout(handle);
  }, [displayed, isDeleting, reduceMotion, settings, wordIndex, words]);

  return displayed;
}
