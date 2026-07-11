import { NextResponse } from "next/server";

// Keep state in a global object to survive webpack hot reloads in development
if (!globalThis.dynamicQuizStore) {
  globalThis.dynamicQuizStore = {
    participants: [],   // array of strings
    teams: [],          // array of team objects
    gameStarted: false,
    gameState: "home",  // 'home' | 'setup' | 'wheel' | 'question' | 'closing'
    currentTeamTurn: 0,
    answeredIds: [],    // array of numbers
    selectedQuestionId: null, // ID of active question
    teamSubmissions: {}, // { [teamId]: 'A' | 'B' | 'C' }
    teamProposals: {},  // { [teamId]: { optionKey: 'A', proposer: 'Name', votes: { [playerName]: true | false } } }
    isRevealed: false
  };
}

const store = globalThis.dynamicQuizStore;

// Consensus resolver to automatically submit or reject a team's proposal
function checkProposalConsensus(teamId) {
  const proposal = store.teamProposals[teamId];
  if (!proposal) return;
  const team = store.teams.find(t => t.id === Number(teamId));
  if (!team) return;

  const totalMembers = team.members.length;
  const votes = proposal.votes;
  const agreeCount = Object.values(votes).filter(v => v === true).length;
  const disagreeCount = Object.values(votes).filter(v => v === false).length;

  if (agreeCount > totalMembers / 2) {
    // Approved! Save as final answer
    store.teamSubmissions[teamId] = proposal.optionKey;
    delete store.teamProposals[teamId];
  } else if (disagreeCount >= totalMembers / 2) {
    // Rejected! Clear proposal so team can select again
    delete store.teamProposals[teamId];
  } else if (agreeCount + disagreeCount === totalMembers) {
    // All members voted, but no strict majority (e.g. tie 1-1)
    if (agreeCount > disagreeCount) {
      store.teamSubmissions[teamId] = proposal.optionKey;
    }
    delete store.teamProposals[teamId];
  }
}

export async function GET() {
  return NextResponse.json({
    participants: store.participants,
    teams: store.teams,
    gameStarted: store.gameStarted,
    gameState: store.gameState,
    currentTeamTurn: store.currentTeamTurn,
    answeredIds: store.answeredIds,
    selectedQuestionId: store.selectedQuestionId,
    teamSubmissions: store.teamSubmissions,
    teamProposals: store.teamProposals || {},
    isRevealed: store.isRevealed
  });
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { action, name, ...payload } = body;

    if (action === "register") {
      const cleanName = name ? name.trim() : "";
      const deviceId = payload.deviceId || "anonymous";
      if (!cleanName) {
        return NextResponse.json({ success: false, error: "El nombre no puede estar vacío." }, { status: 400 });
      }

      if (!store.deviceParticipants) {
        store.deviceParticipants = {};
      }

      // If this device was already registered under a different name, remove the old name
      const oldName = store.deviceParticipants[deviceId];
      if (oldName) {
        store.participants = store.participants.filter(p => p.toLowerCase() !== oldName.toLowerCase());
      }

      // Register the new name for this device
      store.deviceParticipants[deviceId] = cleanName;

      const exists = store.participants.some(p => p.toLowerCase() === cleanName.toLowerCase());
      if (!exists) {
        store.participants.push(cleanName);
      }

      return NextResponse.json({ 
        success: true, 
        participants: store.participants,
        teams: store.teams,
        gameStarted: store.gameStarted,
        gameState: store.gameState,
        selectedQuestionId: store.selectedQuestionId,
        teamSubmissions: store.teamSubmissions,
        teamProposals: store.teamProposals || {},
        isRevealed: store.isRevealed
      });
    }

    if (action === "sync") {
      if (payload.teams !== undefined) store.teams = payload.teams;
      if (payload.gameStarted !== undefined) store.gameStarted = payload.gameStarted;
      if (payload.gameState !== undefined) store.gameState = payload.gameState;
      if (payload.currentTeamTurn !== undefined) store.currentTeamTurn = payload.currentTeamTurn;
      if (payload.answeredIds !== undefined) store.answeredIds = payload.answeredIds;
      if (payload.selectedQuestionId !== undefined) store.selectedQuestionId = payload.selectedQuestionId;
      if (payload.teamSubmissions !== undefined) store.teamSubmissions = payload.teamSubmissions;
      if (payload.isRevealed !== undefined) store.isRevealed = payload.isRevealed;

      return NextResponse.json({ 
        success: true, 
        participants: store.participants,
        teams: store.teams,
        gameStarted: store.gameStarted,
        gameState: store.gameState,
        currentTeamTurn: store.currentTeamTurn,
        answeredIds: store.answeredIds,
        selectedQuestionId: store.selectedQuestionId,
        teamSubmissions: store.teamSubmissions,
        teamProposals: store.teamProposals || {},
        isRevealed: store.isRevealed
      });
    }

    if (action === "propose") {
      const { teamId, optionKey, playerName } = payload;
      if (!store.teamProposals) store.teamProposals = {};
      
      store.teamProposals[teamId] = {
        optionKey,
        proposer: playerName,
        votes: { [playerName]: true } // Proposer agrees by default
      };
      
      checkProposalConsensus(teamId);

      return NextResponse.json({
        success: true,
        teamProposals: store.teamProposals,
        teamSubmissions: store.teamSubmissions
      });
    }

    if (action === "vote") {
      const { teamId, playerName, vote } = payload;
      if (store.teamProposals && store.teamProposals[teamId]) {
        store.teamProposals[teamId].votes[playerName] = vote;
        checkProposalConsensus(teamId);
      }
      return NextResponse.json({
        success: true,
        teamProposals: store.teamProposals,
        teamSubmissions: store.teamSubmissions
      });
    }

    return NextResponse.json({ success: false, error: "Acción no válida." }, { status: 400 });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE() {
  store.participants = [];
  store.teams = [];
  store.gameStarted = false;
  store.gameState = "home";
  store.currentTeamTurn = 0;
  store.answeredIds = [];
  store.selectedQuestionId = null;
  store.teamProposals = {};
  store.deviceParticipants = {};
  store.isRevealed = false;
  return NextResponse.json({ 
    success: true,
    message: "Sesión reiniciada con éxito."
  });
}
