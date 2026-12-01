import type { LayoutServerLoad } from './$types';

import { buildChatSystemPrompt, chatTutorLabel } from '#lib/chat.ts';
import { aiEnabled, aiModel, aiTutorName } from '#lib/config.ts';

export const load: LayoutServerLoad = () => {
  if (!aiEnabled) {
    return { chat: null };
  }

  return {
    chat: {
      model: aiModel,
      systemPrompt: buildChatSystemPrompt(),
      tutorName: aiTutorName,
      tutorLabel: chatTutorLabel(aiTutorName),
    },
  };
};
