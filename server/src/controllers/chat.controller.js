import { chatService } from '../services/chat.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const chatController = {
  send: asyncHandler(async (req, res) => res.json({ success: true, data: await chatService.reply(req.user, req.body) })),
};
