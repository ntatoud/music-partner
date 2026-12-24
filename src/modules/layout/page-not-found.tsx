import { MessagePage } from "#/modules/layout/message-page.tsx";
import { SongsButton } from "#/modules/layout/songs-button.tsx";

export const PageNotFound = () => (
  <MessagePage actions={<SongsButton />} title="Page introuvable">
    Cette adresse ne mène à aucune page.
  </MessagePage>
);
