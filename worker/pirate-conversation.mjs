function validText(value, limit) {
  return typeof value === 'string' && value.trim().length > 0 && value.length <= limit;
}

export function validConversation(body, config) {
  const { pirate, greeting, message, history } = body ?? {};
  return config.pirates.includes(pirate) && validText(message, 400) &&
    (greeting === undefined || config.greetings.includes(greeting)) &&
    Array.isArray(history) && history.length <= 4 &&
    history.every(turn => validText(turn?.question, 400) && validReply(turn?.reply));
}

export function validReply(reply) {
  return validText(reply, 1200);
}

export function conversationMessages({ pirate, greeting, message, history }, config) {
  let instructions = config.instructions + '\nYour name is ' + pirate + '.';
  if (greeting) instructions += '\nYour opening line was: ' + greeting;
  const messages = [{ role: 'system', content: instructions }];
  for (const { question, reply } of history) {
    messages.push({ role: 'user', content: question }, { role: 'assistant', content: reply });
  }
  messages.push({ role: 'user', content: message.trim() });
  return messages;
}
