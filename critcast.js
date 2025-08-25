// CritCast Foundry Plugin
// Sends dice rolls from Foundry VTT to CritCast via REST API

Hooks.once('init', async function() {
  console.log('CritCast Foundry Plugin | Initializing');

  // Register settings for API Key and Table ID
  game.settings.register('critcast-foundry-plugin', 'apiKey', {
    name: 'CritCast API Key',
    hint: 'Enter your CritCast API Key',
    scope: 'world',
    config: true,
    type: String,
    default: ''
  });
  game.settings.register('critcast-foundry-plugin', 'tableId', {
    name: 'CritCast Table ID',
    hint: 'Enter your CritCast Table ID',
    scope: 'world',
    config: true,
    type: String,
    default: ''
  });
});

// Listen for dice roll completion
Hooks.on('diceSoNiceRollComplete', async (message, data) => {
  // Extract roll data from Foundry message
  const apiKey = game.settings.get('critcast-foundry-plugin', 'apiKey');
  const tableId = game.settings.get('critcast-foundry-plugin', 'tableId');
  if (!apiKey || !tableId) return;

  // Example: Extract roll details (customize for your system)
  const rollData = {
    dice: data?.notation || '',
    result: data?.total || 0,
    modifier: 0, // Customize if needed
    total: data?.total || 0,
    rollType: data?.type || 'other',
    playerName: game.user.name,
    characterName: data?.actor?.name || '',
    metadata: {}
  };

  // Build payload for CritCast
  const payload = {
    tableId: tableId,
    rollData: rollData
  };

  // Send to CritCast
  try {
    const response = await fetch('https://api.critcast.com/api/v1/ingest', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey
      },
      body: JSON.stringify(payload)
    });
    if (!response.ok) throw new Error('Failed to send roll to CritCast');
    console.log('CritCast Foundry Plugin | Roll sent:', payload);
  } catch (err) {
    ui.notifications.warn('CritCast: Failed to send roll');
    console.error('CritCast Foundry Plugin | Error:', err);
  }
});
