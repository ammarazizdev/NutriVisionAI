import {Schema, Types, model, type InferSchemaType} from 'mongoose';
import {toJSONTransform} from './shared.js';

const messageSchema = new Schema(
  {
    conversation: {type: Types.ObjectId, ref: 'Conversation', required: true},
    /** Denormalised owner so every query can be scoped by user. */
    user: {type: Types.ObjectId, ref: 'User', required: true},
    role: {type: String, enum: ['user', 'assistant'], required: true},
    content: {type: String, required: true, maxlength: 8000},
    model: {type: String, maxlength: 80},
    usage: {
      inputTokens: {type: Number, min: 0},
      outputTokens: {type: Number, min: 0},
    },
    /** Which of the user's data the assistant was grounded on (e.g. day keys). */
    context: {
      dayKeys: {type: [String], default: undefined},
      mealIds: {type: [{type: Types.ObjectId, ref: 'Meal'}], default: undefined},
    },
    status: {type: String, enum: ['complete', 'failed'], default: 'complete'},
  },
  {timestamps: true, toJSON: toJSONTransform()},
);

messageSchema.index({conversation: 1, createdAt: 1});
messageSchema.index({user: 1, createdAt: -1});

export type Message = InferSchemaType<typeof messageSchema>;
export const MessageModel = model('Message', messageSchema);
