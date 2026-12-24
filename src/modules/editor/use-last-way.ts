import { Result } from "better-result";
import { useState } from "react";

const KEY = "music-partner.way-to-add";

const read = () => {
  const stored = Result.try(() => localStorage.getItem(KEY));

  // WARNING: a browser set to block site data refuses here; there is no last way then.
  return stored.isOk() ? stored.value : null;
};

/** The way to add notes chosen last on this device. Null asks for one. */
export const useLastWay = () => {
  const [way, setWay] = useState(read);

  return {
    forget: () => {
      setWay(null);
    },
    remember: (chosen: string) => {
      Result.try(() => {
        localStorage.setItem(KEY, chosen);
      });
      setWay(chosen);
    },
    way,
  };
};
