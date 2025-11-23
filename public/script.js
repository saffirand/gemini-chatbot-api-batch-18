document.addEventListener('DOMContentLoaded', () => {
  const chatForm = document.getElementById('chat-form');
  const userInput = document.getElementById('user-input');
  const chatBox = document.getElementById('chat-box');

  // Handles form submission
  chatForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const userMessage = userInput.value.trim();
    if (!userMessage) {
      return; // Don't send empty messages
    }

    // 1. Add user's message to the chat box
    addMessageToChatbox('user', userMessage);
    userInput.value = ''; // Clear the input field

    // 2. Show a temporary "Thinking..." bot message
    const thinkingMessageElement = addMessageToChatbox('bot', 'Thinking...');

    try {
      // 3. Send the user's message to the backend API
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          conversation: [{ role: 'user', text: userMessage }],
        }),
      });

      if (!response.ok) {
        // Handle HTTP errors (e.g., 500, 404)
        updateMessage(thinkingMessageElement, 'Failed to get response from server.');
        return;
      }

      const data = await response.json();

      // 4. Replace "Thinking..." with the AI's reply or an error
      if (data && data.result) {
        updateMessage(thinkingMessageElement, data.result);
      } else {
        updateMessage(thinkingMessageElement, 'Sorry, no response received.');
      }
    } catch (error) {
      // 5. Handle network errors or other exceptions
      console.error('Error fetching chat response:', error);
      updateMessage(thinkingMessageElement, 'Failed to get response from server.');
    }
  });

  /**
   * Creates and appends a new message div to the chat box.
   * @param {string} role - The role of the sender ('user' or 'bot').
   * @param {string} text - The message content.
   * @returns {HTMLElement} The created message element.
   */
  function addMessageToChatbox(role, text) {
    const messageElement = document.createElement('div');
    // Add classes for styling based on the role
    messageElement.classList.add('message', `${role}-message`);
    messageElement.textContent = text;
    chatBox.appendChild(messageElement);
    
    // Scroll to the latest message
    chatBox.scrollTop = chatBox.scrollHeight;
    
    return messageElement;
  }

  /**
   * Updates the text content of a message element.
   * @param {HTMLElement} element - The message element to update.
   * @param {string} newText - The new text content.
   */
  function updateMessage(element, newText) {
    if (element) {
      element.textContent = newText;
      chatBox.scrollTop = chatBox.scrollHeight;
    }
  }
});