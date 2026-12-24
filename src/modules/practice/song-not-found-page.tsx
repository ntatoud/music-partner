import { MessagePage } from "#/modules/layout/message-page.tsx";
import { SongsButton } from "#/modules/layout/songs-button.tsx";

export const SongNotFoundPage = () => (
  <MessagePage actions={<SongsButton />} title="Morceau introuvable">
    Il n’est pas sur cet appareil. Un morceau que tu crées reste sur l’appareil
    où tu l’as écrit.
  </MessagePage>
);
