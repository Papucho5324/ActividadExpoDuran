"use client";

import React, { useState, useEffect, useRef } from "react";
import { 
  Users, 
  MessageSquare, 
  Compass, 
  ShieldCheck, 
  Trophy, 
  Sparkles, 
  RotateCcw, 
  Play, 
  CheckCircle2, 
  XCircle, 
  ArrowRight, 
  Check, 
  ChevronLeft,
  Volume2,
  VolumeX,
  Settings,
  Users2,
  HelpCircle,
  QrCode,
  Loader2,
  Smartphone
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { QRCodeSVG } from "qrcode.react";

// Configuration of the questions
const QUESTIONS = [
  {
    id: 1,
    title: "Estructura de Grupo",
    question: "¿Qué diferencia principal hay entre un grupo formal y uno informal?",
    options: [
      { key: "A", text: "El formal tiene reglas y el informal surge por afinidad" },
      { key: "B", text: "El informal paga impuestos" },
      { key: "C", text: "El formal no tiene líder" }
    ],
    correct: "A",
    icon: Users,
    color: "from-blue-500/20 to-indigo-500/20 border-indigo-500/30",
    glowColor: "rgba(99, 102, 241, 0.2)",
    sectorColor: "#818cf8"
  },
  {
    id: 2,
    title: "Etapa de Cuestionamiento",
    question: "Cuando un equipo está en la etapa de 'Cuestionamiento', ¿qué sucede?",
    options: [
      { key: "A", text: "Todos son mejores amigos" },
      { key: "B", text: "Empiezan los desacuerdos y pruebas de límites" },
      { key: "C", text: "Se disuelve el equipo" }
    ],
    correct: "B",
    icon: MessageSquare,
    color: "from-violet-500/20 to-purple-500/20 border-purple-500/30",
    glowColor: "rgba(167, 139, 250, 0.2)",
    sectorColor: "#a78bfa"
  },
  {
    id: 3,
    title: "Relaciones del Grupo",
    question: "¿Qué técnica nos sirve para observar gráficamente quién se relaciona con quién en un grupo?",
    options: [
      { key: "A", text: "El Sociograma" },
      { key: "B", text: "La Entrevista" },
      { key: "C", text: "El Horóscopo" }
    ],
    correct: "A",
    icon: Compass,
    color: "from-pink-500/20 to-fuchsia-500/20 border-fuchsia-500/30",
    glowColor: "rgba(244, 114, 182, 0.2)",
    sectorColor: "#f472b6"
  },
  {
    id: 4,
    title: "Pertenencia en el Equipo",
    question: "¿Qué significa tener 'Pertenencia' en un equipo?",
    options: [
      { key: "A", text: "Ser el dueño de la empresa" },
      { key: "B", text: "Sentirse parte del equipo y participar con confianza" },
      { key: "C", text: "Llegar temprano" }
    ],
    correct: "B",
    icon: ShieldCheck,
    color: "from-teal-500/20 to-emerald-500/20 border-emerald-500/30",
    glowColor: "rgba(45, 212, 191, 0.2)",
    sectorColor: "#2dd4bf"
  }
];

// Available team templates
const TEAM_TEMPLATES = [
  { name: "Equipo Sinergia", color: "text-indigo-400 border-indigo-500/30 bg-indigo-500/5", glow: "rgba(99, 102, 241, 0.15)", pill: "bg-indigo-500/20 text-indigo-300 border-indigo-500/30" },
  { name: "Equipo Cohesión", color: "text-purple-400 border-purple-500/30 bg-purple-500/5", glow: "rgba(167, 139, 250, 0.15)", pill: "bg-purple-500/20 text-purple-300 border-purple-500/30" },
  { name: "Equipo Feedback", color: "text-pink-400 border-pink-500/30 bg-pink-500/5", glow: "rgba(244, 114, 182, 0.15)", pill: "bg-pink-500/20 text-pink-300 border-pink-500/30" },
  { name: "Equipo Empatía", color: "text-teal-400 border-teal-500/30 bg-teal-500/5", glow: "rgba(45, 212, 191, 0.15)", pill: "bg-teal-500/20 text-teal-300 border-teal-500/30" }
];

export default function Home() {
  const [role, setRole] = useState("presenter"); // 'presenter' | 'player'
  const [gameState, setGameState] = useState("home"); // 'home' | 'setup' | 'wheel' | 'question' | 'closing'
  const [gameMode, setGameMode] = useState("teams"); // 'individual' | 'teams'
  
  // Shared States (synchronized with server)
  const [participants, setParticipants] = useState([]);
  const [teams, setTeams] = useState([]);
  const [currentTeamTurn, setCurrentTeamTurn] = useState(0);
  const [answeredIds, setAnsweredIds] = useState([]);
  const [selectedQuestion, setSelectedQuestion] = useState(null);
  const [gameStarted, setGameStarted] = useState(false);

  // Player Specific States
  const [playerNameInput, setPlayerNameInput] = useState("");
  const [registeredName, setRegisteredName] = useState("");
  const [registering, setRegistering] = useState(false);
  const [selectedQuestionId, setSelectedQuestionId] = useState(null);
  const [isMounted, setIsMounted] = useState(false);

  // Presenter Config/QR
  const [numTeamsToCreate, setNumTeamsToCreate] = useState(2);
  const [qrUrl, setQrUrl] = useState("");
  const [networkIp, setNetworkIp] = useState("");
  const [showIpSetup, setShowIpSetup] = useState(false);

  // Interactive UI specific states
  const [teamSubmissions, setTeamSubmissions] = useState({});
  const [teamProposals, setTeamProposals] = useState({});
  const [isRevealed, setIsRevealed] = useState(false);
  const [individualScore, setIndividualScore] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [wheelRotation, setWheelRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [wheelMessage, setWheelMessage] = useState("¡Haz girar la ruleta!");
  const [countdown, setCountdown] = useState(null);
  const [autoRevealCountdown, setAutoRevealCountdown] = useState(null);
  const [showLastQuestionIntro, setShowLastQuestionIntro] = useState(false);

  // Refs
  const audioContextRef = useRef(null);
  const introTriggeredRef = useRef(false);

  // 1. Detect Role on Mount
  useEffect(() => {
    setIsMounted(true);
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const isMobileDevice = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
      
      // Get or generate a unique device ID
      let deviceId = localStorage.getItem("group_dynamic_device_id");
      if (!deviceId) {
        deviceId = crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2) + Date.now().toString(36);
        localStorage.setItem("group_dynamic_device_id", deviceId);
      }

      if (params.get("role") === "presenter") {
        setRole("presenter");
      } else if (params.get("role") === "player" || isMobileDevice) {
        setRole("player");
        
        // Check local storage for existing registration
        const savedName = localStorage.getItem("group_dynamic_player_name");
        if (savedName) {
          setRegisteredName(savedName);
          // Re-register silently with device ID
          fetch("/api/session", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action: "register", name: savedName, deviceId })
          }).catch(err => console.error("Error auto-registering:", err));
        }
      } else {
        setRole("presenter");
        // Create QR link pointing to player role
        const hostname = window.location.hostname;
        const port = window.location.port ? `:${window.location.port}` : "";
        setQrUrl(`http://${hostname}${port}/?role=player`);
        if (hostname === "localhost" || hostname === "127.0.0.1") {
          setShowIpSetup(true);
        }
      }
    }
  }, []);

  // Clear stale session memory on server when presenter starts lobby fresh
  useEffect(() => {
    if (role === "presenter" && !gameStarted && gameState === "home") {
      fetch("/api/session", { method: "DELETE" }).catch(err => console.error("Error clearing stale session:", err));
    }
  }, [role, gameStarted, gameState]);

  // Update QR when IP changes manually
  useEffect(() => {
    if (networkIp && role === "presenter") {
      setQrUrl(`http://${networkIp.trim()}:3000/?role=player`);
    }
  }, [networkIp, role]);

  // 2. Presenter polling
  useEffect(() => {
    if (role !== "presenter") return;

    const pollInterval = setInterval(() => {
      fetch("/api/session")
        .then(res => res.json())
        .then(data => {
          setParticipants(data.participants || []);
          setTeams(data.teams || []);
          
          // Mirror selection states from players in active question
          if (data.gameState === "question") {
            setTeamSubmissions(data.teamSubmissions || {});
            setTeamProposals(data.teamProposals || {});
            setIsRevealed(data.isRevealed || false);
          }
        })
        .catch(err => console.error("Error polling presenter state:", err));
    }, 1500);

    return () => clearInterval(pollInterval);
  }, [role, gameState]);

  // 3. Player polling (waiting room and active game sync)
  useEffect(() => {
    if (role !== "player" || !registeredName) return;

    const pollInterval = setInterval(() => {
      fetch("/api/session")
        .then(res => res.json())
        .then(data => {
          // Check if we are still in the server's participant list (cleared if session resets)
          const isStillRegistered = data.participants && data.participants.some(p => p.toLowerCase() === registeredName.toLowerCase());
          if (!isStillRegistered) {
            localStorage.removeItem("group_dynamic_player_name");
            setRegisteredName("");
            setPlayerNameInput("");
            return;
          }
          setParticipants(data.participants || []);
          setTeams(data.teams || []);
          setGameStarted(data.gameStarted || false);
          setGameState(data.gameState || "home");
          setCurrentTeamTurn(data.currentTeamTurn || 0);
          setAnsweredIds(data.answeredIds || []);
          setSelectedQuestionId(data.selectedQuestionId || null);
          setTeamSubmissions(data.teamSubmissions || {});
          setTeamProposals(data.teamProposals || {});
          setIsRevealed(data.isRevealed || false);
        })
        .catch(err => console.error("Error polling player state:", err));
    }, 1500);

    return () => clearInterval(pollInterval);
  }, [role, registeredName]);

  // Sound Synthesizer
  const playTone = (frequency, type, duration) => {
    if (!soundEnabled || typeof window === "undefined") return;
    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
      }
      const ctx = audioContextRef.current;
      if (ctx.state === "suspended") {
        ctx.resume();
      }

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = type || "sine";
      osc.frequency.setValueAtTime(frequency, ctx.currentTime);
      
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (e) {
      console.warn("Audio Context failed to play tone:", e);
    }
  };

  const playSuccessSound = () => {
    playTone(523.25, "sine", 0.15); // C5
    setTimeout(() => playTone(659.25, "sine", 0.3), 100); // E5
  };

  const playFailureSound = () => {
    playTone(220, "triangle", 0.4); // A3
    setTimeout(() => playTone(146.83, "triangle", 0.3), 85); // D3
  };

  const playSpinSound = () => {
    let time = 0;
    for (let i = 0; i < 18; i++) {
      setTimeout(() => {
        playTone(500 + i * 35, "sine", 0.03);
      }, time);
      time += 50 + i * 18;
    }
  };

  const playClickSound = () => {
    playTone(700, "sine", 0.05);
  };

  const playVictoryFanfare = () => {
    const notes = [
      { freq: 261.63, dur: 0.12 }, // C4
      { freq: 329.63, dur: 0.12 }, // E4
      { freq: 392.00, dur: 0.12 }, // G4
      { freq: 523.25, dur: 0.35 }, // C5
      { freq: 392.00, dur: 0.18 }, // G4
      { freq: 523.25, dur: 0.55 }  // C5
    ];
    let time = 0;
    notes.forEach(note => {
      setTimeout(() => {
        playTone(note.freq, "sine", note.dur * 1.5);
      }, time);
      time += note.dur * 1000;
    });
  };

  const triggerConfetti = () => {
    if (typeof window === "undefined") return;
    import("canvas-confetti").then((module) => {
      const confetti = module.default;
      confetti({
        particleCount: 130,
        spread: 80,
        origin: { y: 0.6 },
        colors: ["#818cf8", "#a78bfa", "#f472b6", "#2dd4bf", "#34d399"]
      });
      setTimeout(() => {
        confetti({
          particleCount: 50,
          angle: 60,
          spread: 60,
          origin: { x: 0, y: 0.8 }
        });
      }, 150);
      setTimeout(() => {
        confetti({
          particleCount: 50,
          angle: 120,
          spread: 60,
          origin: { x: 1, y: 0.8 }
        });
      }, 280);
    });
  };

  // Continuous victory celebration confetti on closing screen (Presenter only)
  useEffect(() => {
    let interval = null;
    if (role === "presenter" && gameState === "closing" && gameMode === "teams" && teams.length > 0) {
      playVictoryFanfare();
      triggerConfetti();
      interval = setInterval(() => {
        triggerConfetti();
      }, 1400);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [gameState, role]);

  // Synchronize presenter state to server
  const syncPresenterState = async (updates) => {
    try {
      await fetch("/api/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "sync",
          ...updates
        })
      });
    } catch (err) {
      console.error("Error syncing state to server:", err);
    }
  };

  // Participant register flow
  const handleRegisterPlayer = async (e) => {
    e.preventDefault();
    const name = playerNameInput.trim();
    if (!name) return;

    playClickSound();
    setRegistering(true);

    try {
      const deviceId = localStorage.getItem("group_dynamic_device_id") || "anonymous";
      const res = await fetch("/api/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "register", name, deviceId })
      });
      const data = await res.json();
      if (res.ok) {
        setRegisteredName(name);
        localStorage.setItem("group_dynamic_player_name", name);
        setParticipants(data.participants || []);
      } else {
        alert(data.error || "Error al registrar nombre.");
      }
    } catch (err) {
      console.error("Connection error during registration:", err);
      alert("Error de conexión con el servidor local.");
    } finally {
      setRegistering(false);
    }
  };

  // Automatically split participants into teams and start
  const handleStartActivityAutomatic = async () => {
    playClickSound();
    
    let newTeams = [];
    let calculatedMode = "individual";
    
    if (participants.length > 0) {
      calculatedMode = "teams";
      
      // Decide team count based on lobby size
      let teamCount = 2;
      if (participants.length >= 12) {
        teamCount = 4;
      } else if (participants.length >= 7) {
        teamCount = 3;
      } else {
        teamCount = 2;
      }
      
      const shuffled = [...participants].sort(() => Math.random() - 0.5);
      const finalTeamCount = Math.min(4, Math.min(teamCount, participants.length));

      newTeams = Array.from({ length: finalTeamCount }, (_, i) => ({
        id: i + 1,
        name: TEAM_TEMPLATES[i].name,
        color: TEAM_TEMPLATES[i].color,
        glow: TEAM_TEMPLATES[i].glow,
        pill: TEAM_TEMPLATES[i].pill,
        members: [],
        score: 0
      }));

      shuffled.forEach((name, idx) => {
        newTeams[idx % finalTeamCount].members.push(name);
      });
    }

    setGameMode(calculatedMode);

    // Sync to server
    await syncPresenterState({
      teams: newTeams,
      gameStarted: true,
      gameState: "wheel",
      currentTeamTurn: 0,
      answeredIds: [],
      selectedQuestionId: null,
      selectedOption: null,
      isRevealed: false
    });

    // Update local states
    setTeams(newTeams);
    setCurrentTeamTurn(0);
    setAnsweredIds([]);
    setGameState("wheel");
    setWheelMessage("¡Equipos creados! Gira la ruleta.");
  };



  const spinRoulette = async () => {
    const remaining = QUESTIONS.filter(q => !answeredIds.includes(q.id));
    if (remaining.length === 0) {
      setWheelMessage("¡Todos los retos completados!");
      return;
    }

    setSpinning(true);
    setWheelMessage("Seleccionando reto...");
    playSpinSound();

    const nextQ = remaining[Math.floor(Math.random() * remaining.length)];
    
    const angleStep = 360 / remaining.length;
    const indexInRemaining = remaining.findIndex(q => q.id === nextQ.id);
    const midAngle = indexInRemaining * angleStep + angleStep / 2;

    const extraSpins = 6;
    const baseRotation = Math.ceil(wheelRotation / 360) * 360;
    const targetRotation = baseRotation + (extraSpins * 360) - midAngle;
    setWheelRotation(targetRotation);

    setTimeout(async () => {
      setSpinning(false);
      setWheelMessage(`¡Reto Seleccionado: ${nextQ.title}!`);
      
      setSelectedQuestion(nextQ);
      setTeamSubmissions({});
      setIsRevealed(false);
      setGameState("question");

      await syncPresenterState({
        gameState: "question",
        selectedQuestionId: nextQ.id,
        teamSubmissions: {},
        isRevealed: false
      });
    }, 4200);
  };

  const selectQuestionDirectly = async (q) => {
    if (answeredIds.includes(q.id) || spinning) return;
    playClickSound();
    
    setSelectedQuestion(q);
    setTeamSubmissions({});
    setIsRevealed(false);
    setGameState("question");

    await syncPresenterState({
      gameState: "question",
      selectedQuestionId: q.id,
      teamSubmissions: {},
      isRevealed: false
    });
  };

  const handleSelectOption = async (key) => {
    if (isRevealed) return;
    playClickSound();

    if (role === "player") {
      if (!myTeam) return;
      if (teamSubmissions[myTeam.id]) return; // Already answered
      if (teamProposals[myTeam.id]) return; // Proposal already in progress

      try {
        const res = await fetch("/api/session", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "propose",
            teamId: myTeam.id,
            optionKey: key,
            playerName: registeredName
          })
        });
        const data = await res.json();
        if (res.ok) {
          setTeamProposals(data.teamProposals || {});
          setTeamSubmissions(data.teamSubmissions || {});
        }
      } catch (err) {
        console.error("Error proposing option:", err);
      }
    } else {
      // Presenter click fallback: submit choice for first team that hasn't answered yet
      const nextTeamToAnswer = teams.find(t => !teamSubmissions[t.id]);
      if (!nextTeamToAnswer) return;

      const updatedSubmissions = {
        ...teamSubmissions,
        [nextTeamToAnswer.id]: key
      };
      setTeamSubmissions(updatedSubmissions);

      await syncPresenterState({
        teamSubmissions: updatedSubmissions
      });
    }
  };

  const handleCastVote = async (voteValue) => {
    if (!myTeam) return;
    playClickSound();

    try {
      const res = await fetch("/api/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "vote",
          teamId: myTeam.id,
          playerName: registeredName,
          vote: voteValue
        })
      });
      const data = await res.json();
      if (res.ok) {
        setTeamProposals(data.teamProposals || {});
        setTeamSubmissions(data.teamSubmissions || {});
      }
    } catch (err) {
      console.error("Error casting vote:", err);
    }
  };

  const revealAnswer = async () => {
    if (isRevealed) return;
    setIsRevealed(true);
    
    const correct = selectedQuestion.correct;
    let updatedTeams = [...teams];

    if (gameMode === "teams" && teams.length > 0) {
      updatedTeams = teams.map(t => {
        const choice = teamSubmissions[t.id];
        if (choice === correct) {
          return { ...t, score: t.score + 1 };
        }
        return t;
      });
      setTeams(updatedTeams);
    } else {
      // Individual mode fallback
      const hasCorrect = Object.values(teamSubmissions).includes(correct);
      if (hasCorrect) {
        setIndividualScore(prev => prev + 1);
      }
    }

    playSuccessSound();
    triggerConfetti();

    // Sync updated score and reveal state to server
    await syncPresenterState({
      teams: updatedTeams,
      isRevealed: true
    });

    // If it is the last question, bypass the countdown display and transition directly to podium in 2.5s
    const isLastQuestion = (answeredIds.length + 1) === QUESTIONS.length;
    if (isLastQuestion) {
      setTimeout(async () => {
        await autoTriggerNextStep();
      }, 2500);
    } else {
      setCountdown(3);
    }
  };

  const autoTriggerNextStep = async () => {
    const newAnsweredIds = [...answeredIds, selectedQuestion.id];
    setAnsweredIds(newAnsweredIds);
    
    // Reset local state
    setSelectedQuestion(null);
    setTeamSubmissions({});
    setIsRevealed(false);

    if (newAnsweredIds.length === QUESTIONS.length) {
      setGameState("closing");
      await syncPresenterState({
        gameState: "closing",
        answeredIds: newAnsweredIds,
        selectedQuestionId: null,
        teamSubmissions: {},
        isRevealed: false
      });
    } else if (newAnsweredIds.length === QUESTIONS.length - 1) {
      // Only 1 question left: go to wheel state to show the last question intro overlay, but do NOT trigger automatic spin!
      setGameState("wheel");
      await syncPresenterState({
        gameState: "wheel",
        answeredIds: newAnsweredIds,
        selectedQuestionId: null,
        teamSubmissions: {},
        isRevealed: false
      });
    } else {
      setGameState("wheel");
      await syncPresenterState({
        gameState: "wheel",
        answeredIds: newAnsweredIds,
        selectedQuestionId: null,
        teamSubmissions: {},
        isRevealed: false
      });
      // Trigger automatic spin
      setTimeout(() => {
        spinRouletteAuto(newAnsweredIds);
      }, 1000);
    }
  };

  const spinRouletteAuto = async (currentAnsweredIds) => {
    const remaining = QUESTIONS.filter(q => !currentAnsweredIds.includes(q.id));
    if (remaining.length === 0) return;

    setSpinning(true);
    setWheelMessage("Seleccionando el siguiente reto...");
    playSpinSound();

    const nextQ = remaining[Math.floor(Math.random() * remaining.length)];
    
    const angleStep = 360 / remaining.length;
    const indexInRemaining = remaining.findIndex(q => q.id === nextQ.id);
    const midAngle = indexInRemaining * angleStep + angleStep / 2;

    const extraSpins = 6;
    const baseRotation = Math.ceil(wheelRotation / 360) * 360;
    const targetRotation = baseRotation + (extraSpins * 360) - midAngle;
    setWheelRotation(targetRotation);

    setTimeout(async () => {
      setSpinning(false);
      setWheelMessage(`¡Reto Seleccionado: ${nextQ.title}!`);
      
      setSelectedQuestion(nextQ);
      setTeamSubmissions({});
      setIsRevealed(false);
      setGameState("question");

      await syncPresenterState({
        gameState: "question",
        selectedQuestionId: nextQ.id,
        teamSubmissions: {},
        isRevealed: false
      });
    }, 4200);
  };

  const nextStep = async () => {
    // Falls back to manual trigger if they want to skip early
    playClickSound();
    setCountdown(null); // Cancel countdown
    await autoTriggerNextStep();
  };

  const resetGame = async () => {
    playClickSound();
    // Delete session on server
    await fetch("/api/session", { method: "DELETE" });

    // Reset local presenter state
    setAnsweredIds([]);
    setParticipants([]);
    setTeams([]);
    setSelectedQuestion(null);
    setTeamSubmissions({});
    setIsRevealed(false);
    setIndividualScore(0);
    setWheelRotation(0);
    setWheelMessage("¡Haz girar la ruleta!");
    setGameState("home");
    setCountdown(null);
  };

  // Computations
  const remainingQuestions = QUESTIONS.filter(q => !answeredIds.includes(q.id));
  const activeTeam = gameMode === "teams" && teams.length > 0 ? teams[currentTeamTurn] : null;

  // Determine player's team and status
  const myTeam = role === "player" && teams.length > 0
    ? teams.find(t => t.members.some(name => name.toLowerCase() === registeredName.toLowerCase()))
    : null;

  // 4. Presenter Countdown Hook
  useEffect(() => {
    if (role !== "presenter" || countdown === null) return;
    if (countdown === 0) {
      setCountdown(null);
      autoTriggerNextStep();
      return;
    }
    const timer = setTimeout(() => {
      setCountdown(prev => prev - 1);
    }, 1000);
    return () => clearTimeout(timer);
  }, [countdown, role]);

  // 5. Presenter Auto-Reveal Detection Hook (When all teams answer)
  useEffect(() => {
    if (role !== "presenter" || gameState !== "question" || isRevealed) {
      setAutoRevealCountdown(null);
      return;
    }
    if (teams.length > 0 && Object.keys(teamSubmissions).length === teams.length) {
      if (autoRevealCountdown === null) {
        setAutoRevealCountdown(2);
      }
    } else {
      setAutoRevealCountdown(null);
    }
  }, [teamSubmissions, teams, gameState, isRevealed, role, autoRevealCountdown]);

  // 6. Presenter Auto-Reveal Countdown Hook
  useEffect(() => {
    if (role !== "presenter" || autoRevealCountdown === null) return;
    if (autoRevealCountdown === 0) {
      setAutoRevealCountdown(null);
      revealAnswer();
      return;
    }
    const timer = setTimeout(() => {
      setAutoRevealCountdown(prev => prev - 1);
    }, 1000);
    return () => clearTimeout(timer);
  }, [autoRevealCountdown, role]);

  // 7. Presenter Final Question Auto-Transition Hook
  useEffect(() => {
    if (role !== "presenter" || gameState !== "wheel" || spinning) return;
    
    if (remainingQuestions.length === 1 && !introTriggeredRef.current) {
      introTriggeredRef.current = true;
      setShowLastQuestionIntro(true);
      playSuccessSound();

      const timer = setTimeout(async () => {
        setShowLastQuestionIntro(false);
        const lastQ = remainingQuestions[0];
        setSelectedQuestion(lastQ);
        setTeamSubmissions({});
        setIsRevealed(false);
        setGameState("question");

        await syncPresenterState({
          gameState: "question",
          selectedQuestionId: lastQ.id,
          teamSubmissions: {},
          isRevealed: false
        });
        
        introTriggeredRef.current = false;
      }, 3500);

      return () => clearTimeout(timer);
    }
    
    if (gameState !== "wheel") {
      introTriggeredRef.current = false;
    }
  }, [gameState, remainingQuestions.length, role, spinning]);



  // Prevent Hydration Mismatch by serving loading state until mounted
  if (!isMounted) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#060415] text-zinc-100 px-4 py-8 relative overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[40vw] h-[40vw] rounded-full bg-violet-600/10 blur-[120px] pointer-events-none animate-pulse-slow"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40vw] h-[40vw] rounded-full bg-blue-600/10 blur-[120px] pointer-events-none animate-pulse-slow"></div>
        <div className="flex flex-col items-center gap-3 z-10">
          <div className="w-8 h-8 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin"></div>
          <span className="text-xs text-indigo-400 font-semibold tracking-wider uppercase animate-pulse">Cargando Actividad...</span>
        </div>
      </div>
    );
  }

  // Render components
  return (
    <div className="min-h-screen flex flex-col items-center justify-between text-zinc-100 select-none px-4 py-8 relative overflow-hidden">
      
      {/* Dynamic Glow Spots */}
      <div className="glow-spot-1"></div>
      <div className="glow-spot-2"></div>
      <div className="glow-spot-3"></div>

      {/* Global Header */}
      <header className="w-full max-w-6xl flex justify-between items-center z-10">
        <div className="flex items-center gap-2 border border-white/5 backdrop-blur-lg bg-white/5 px-4 py-1.5 rounded-full text-xs font-semibold tracking-wider text-indigo-300">
          <span className="w-2 h-2 rounded-full bg-indigo-500 animate-ping"></span>
          TEORÍA DE GRUPOS Y COMUNICACIÓN
        </div>
        
        <div className="flex items-center gap-2">
          {role === "player" && (
            <div className="text-xs bg-white/5 border border-white/10 px-3 py-1.5 rounded-full text-zinc-400 font-medium flex items-center gap-1.5">
              <Smartphone size={12} />
              <span>Participante</span>
            </div>
          )}
          <button 
            onClick={() => setSoundEnabled(!soundEnabled)} 
            className="p-2.5 rounded-full border border-white/10 bg-white/5 backdrop-blur-md hover:bg-white/10 transition-colors text-zinc-400 hover:text-white"
            title={soundEnabled ? "Silenciar" : "Activar sonido"}
          >
            {soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
          </button>
        </div>
      </header>

      {/* Main Switcher */}
      <main className="w-full flex-1 flex items-center justify-center py-6 z-10 max-w-5xl">
        <AnimatePresence mode="wait">
          
          {/* ========================================================
              ROLE: PARTICIPANTE (MOBILE PLAYER VIEW)
             ======================================================== */}
          {role === "player" && (
            <motion.div
              key="player-root"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full max-w-md flex flex-col items-center"
            >
              {/* Form 1: Registration Form */}
              {!registeredName ? (
                <motion.div
                  key="player-register"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="w-full glass-panel p-6 rounded-3xl border border-white/5 shadow-2xl relative text-center"
                >
                  <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-violet-500 to-transparent"></div>
                  
                  <div className="w-12 h-12 rounded-2xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center mx-auto mb-4 text-violet-400">
                    <Smartphone size={24} />
                  </div>

                  <h2 className="text-xl font-bold tracking-tight mb-2">Ingresar a la Dinámica</h2>
                  <p className="text-xs text-zinc-400 leading-relaxed font-light mb-6">
                    Introduce tu nombre. El sistema te agregará automáticamente a un equipo una vez que comience la competencia.
                  </p>

                  <form onSubmit={handleRegisterPlayer} className="flex flex-col gap-4">
                    <input 
                      type="text" 
                      required
                      placeholder="Escribe tu nombre..."
                      value={playerNameInput}
                      onChange={(e) => setPlayerNameInput(e.target.value)}
                      disabled={registering}
                      className="w-full bg-zinc-950/40 border border-white/10 rounded-xl px-4 py-3 text-sm text-zinc-300 focus:outline-none focus:border-violet-500 text-center font-light"
                    />
                    <button
                      type="submit"
                      disabled={registering || !playerNameInput.trim()}
                      className="w-full py-3 bg-gradient-to-r from-indigo-600 to-violet-600 rounded-xl font-bold text-sm tracking-wider shadow-lg hover:from-indigo-500 hover:to-violet-500 transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {registering ? (
                        <>
                          <Loader2 size={16} className="animate-spin" />
                          <span>Ingresando...</span>
                        </>
                      ) : (
                        <span>INGRESAR</span>
                      )}
                    </button>
                  </form>
                </motion.div>
              ) : (
                /* Registered States */
                <AnimatePresence mode="wait">
                  
                  {/* Lobby Wait: Waiting for presentor to generate teams */}
                  {!gameStarted && (
                    <motion.div
                      key="player-wait"
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -15 }}
                      className="w-full glass-panel p-6 rounded-3xl border border-white/5 text-center"
                    >
                      <div className="w-10 h-10 rounded-full border border-white/5 bg-white/5 flex items-center justify-center mx-auto mb-4 animate-ping text-indigo-400">
                        <Smartphone size={18} />
                      </div>
                      
                      <h3 className="text-lg font-bold text-zinc-100 mb-1">¡Hola, {registeredName}!</h3>
                      <p className="text-xs text-indigo-400 font-medium">Te has unido correctamente</p>

                      <div className="my-6 py-4 border-y border-white/5">
                        <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold block mb-2">
                          Participantes Unidos ({participants.length})
                        </span>
                        
                        <div className="flex flex-wrap justify-center gap-1.5 max-h-36 overflow-y-auto px-2">
                          {participants.map((name, i) => (
                            <span 
                              key={i} 
                              className={`px-2.5 py-1 rounded-full text-[10px] border ${
                                name.toLowerCase() === registeredName.toLowerCase()
                                  ? "bg-indigo-500/20 text-indigo-300 border-indigo-500/30 font-bold"
                                  : "bg-white/5 text-zinc-400 border-white/5 font-light"
                              }`}
                            >
                              {name}
                            </span>
                          ))}
                        </div>
                      </div>

                      <p className="text-xs text-zinc-400 font-light leading-relaxed">
                        Espera a que el presentador divida al salón en grupos en la pantalla principal...
                      </p>
                    </motion.div>
                  )}

                  {/* Active Game View: Joined Team + Leaderboard */}
                  {gameStarted && gameState !== "closing" && (
                    <motion.div
                      key="player-game"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="w-full flex flex-col gap-4"
                    >
                      {/* 1. Team Card */}
                      {myTeam ? (
                        <div 
                          className={`p-5 rounded-2xl border ${myTeam.color} shadow-lg text-center`}
                          style={{ boxShadow: `0 8px 30px -10px ${myTeam.glow}` }}
                        >
                          <span className="text-[9px] uppercase tracking-widest font-bold text-zinc-400 block mb-1">Perteneces al</span>
                          <h3 className="text-xl font-extrabold tracking-wide text-zinc-100">{myTeam.name}</h3>
                          
                          {myTeam.members.length > 0 && (
                            <div className="mt-3 pt-3 border-t border-white/5">
                              <span className="text-[8px] text-zinc-500 uppercase font-bold tracking-wider block mb-1">Tus compañeros de equipo</span>
                              <p className="text-[10px] text-zinc-300 font-light leading-relaxed">
                                {myTeam.members.join(", ")}
                              </p>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="p-4 rounded-2xl border border-white/5 bg-white/2 text-center text-zinc-400 text-xs">
                          Observando la partida (No asignado a ningún equipo)
                        </div>
                      )}

                      {/* 2. Turn and state status */}
                      <div className="glass-panel p-4 rounded-2xl border border-white/5 text-center">
                        {teams.length > 0 && teams[currentTeamTurn] ? (
                          <div className="flex flex-col items-center gap-1">
                            <span className="text-[8px] text-zinc-500 uppercase tracking-widest font-bold">Turno actual</span>
                            <span className={`text-xs font-bold ${
                              myTeam?.id === teams[currentTeamTurn].id ? "text-indigo-400 animate-pulse" : "text-zinc-200"
                            }`}>
                              {myTeam?.id === teams[currentTeamTurn].id 
                                ? "★ ¡Es el turno de tu equipo!" 
                                : `Responde: ${teams[currentTeamTurn].name}`}
                            </span>
                          </div>
                        ) : (
                          <span className="text-xs text-zinc-400">Partida en progreso</span>
                        )}
                      </div>

                      {/* 3. Live Leaderboard */}
                      {teams.length > 0 && (
                        <div className="glass-panel p-4 rounded-2xl border border-white/5 flex flex-col gap-3">
                          <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-1.5">
                            <Trophy size={12} className="text-yellow-400" />
                            <span>Leaderboard en Vivo</span>
                          </h4>

                          <div className="flex flex-col gap-2">
                            {[...teams]
                              .sort((a, b) => b.score - a.score)
                              .map((t, idx) => {
                                const isMyTeam = myTeam?.id === t.id;
                                return (
                                  <div 
                                    key={t.id} 
                                    className={`flex justify-between items-center p-3 rounded-xl border ${
                                      isMyTeam ? "border-indigo-500/50 bg-indigo-500/10" : "border-white/5 bg-white/2"
                                    }`}
                                  >
                                    <div className="flex items-center gap-2.5">
                                      <div className={`w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-bold ${
                                        idx === 0 ? "bg-yellow-500/20 text-yellow-300 border border-yellow-500/30" : "bg-zinc-800 text-zinc-400"
                                      }`}>
                                        {idx + 1}
                                      </div>
                                      <span className={`text-xs font-bold ${isMyTeam ? "text-indigo-300" : "text-zinc-200"}`}>
                                        {t.name} {isMyTeam && "(Tú)"}
                                      </span>
                                    </div>
                                    <span className={`text-xs font-extrabold ${isMyTeam ? "text-indigo-300" : "text-zinc-400"}`}>
                                      {t.score} Pts
                                    </span>
                                  </div>
                                );
                              })}
                          </div>
                        </div>
                      )}

                      {/* Sync Active Question Card on mobile phone */}
                      {gameState === "question" && selectedQuestionId && (
                        <div className="glass-panel p-5 rounded-3xl border border-white/5 shadow-lg mt-3 text-left">
                          {(() => {
                             const q = QUESTIONS.find(item => item.id === selectedQuestionId);
                            if (!q) return null;
                            
                            const myChoice = myTeam ? teamSubmissions[myTeam.id] : null;
                            const hasSubmitted = !!myChoice;
                            const canSubmit = myTeam && !hasSubmitted && !isRevealed;
                            const proposal = myTeam ? teamProposals[myTeam.id] : null;

                            if (proposal) {
                              const proposedOpt = q.options.find(o => o.key === proposal.optionKey);
                              const myVote = proposal.votes[registeredName];
                              const hasVoted = myVote !== undefined;

                              return (
                                <>
                                  <div className="flex items-center justify-between mb-3 border-b border-white/5 pb-2">
                                    <span className="text-[9px] text-pink-400 font-bold uppercase tracking-wider flex items-center gap-1.5 animate-pulse">
                                      <Sparkles size={12} />
                                      <span>Votación en Curso</span>
                                    </span>
                                    <span className="text-[9px] font-semibold bg-pink-500/20 text-pink-300 px-2 py-0.5 rounded-full">
                                      Consenso Grupal
                                    </span>
                                  </div>

                                  <div className="p-4 bg-white/5 rounded-2xl border border-white/10 text-center mb-5">
                                    <span className="text-[10px] text-zinc-400 block mb-1">
                                      {proposal.proposer} propone la opción:
                                    </span>
                                    <div className="flex items-center gap-2 justify-center mb-2">
                                      <div className="w-6 h-6 rounded-full border border-indigo-400/50 bg-indigo-500/10 flex items-center justify-center text-xs font-bold text-indigo-300">
                                        {proposal.optionKey}
                                      </div>
                                      <span className="text-xs text-zinc-200 font-medium">{proposedOpt?.text}</span>
                                    </div>
                                    <p className="text-[10px] text-zinc-500 leading-normal italic">
                                      ¿Estás a favor o en contra de registrar esta opción para tu equipo?
                                    </p>
                                  </div>

                                  <div className="flex flex-col gap-2.5 mb-5">
                                    <span className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold block pl-1">
                                      Estado de Votación
                                    </span>
                                    {myTeam.members.map(member => {
                                      const vote = proposal.votes[member];
                                      const isProposer = member === proposal.proposer;
                                      
                                      let statusLabel = "Pendiente...";
                                      let statusStyle = "text-zinc-500 font-medium animate-pulse";
                                      
                                      if (isProposer) {
                                        statusLabel = "A Favor (Proponente)";
                                        statusStyle = "text-indigo-400 font-bold";
                                      } else if (vote === true) {
                                        statusLabel = "A Favor (✓)";
                                        statusStyle = "text-green-400 font-bold";
                                      } else if (vote === false) {
                                        statusLabel = "En Contra (✗)";
                                        statusStyle = "text-red-400 font-bold shadow-[0_0_8px_rgba(239,68,68,0.2)]";
                                      }

                                      return (
                                        <div key={member} className="flex justify-between items-center p-2.5 rounded-lg bg-zinc-950/40 border border-white/5 text-xs">
                                          <span className="text-zinc-300">{member} {member === registeredName && "(Tú)"}</span>
                                          <span className={statusStyle}>{statusLabel}</span>
                                        </div>
                                      );
                                    })}
                                  </div>

                                  {!hasVoted && proposal.proposer !== registeredName ? (
                                    <div className="flex gap-3 mt-4">
                                      <button
                                        onClick={() => handleCastVote(false)}
                                        className="flex-1 py-3 bg-red-600/20 border border-red-500/30 rounded-xl font-bold text-xs text-red-300 tracking-wider hover:bg-red-600/30 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                                      >
                                        <XCircle size={14} />
                                        <span>EN CONTRA</span>
                                      </button>
                                      <button
                                        onClick={() => handleCastVote(true)}
                                        className="flex-1 py-3 bg-green-600/20 border border-green-500/30 rounded-xl font-bold text-xs text-green-300 tracking-wider hover:bg-green-600/30 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                                      >
                                        <Check size={14} strokeWidth={2.5} />
                                        <span>A FAVOR</span>
                                      </button>
                                    </div>
                                  ) : (
                                    <div className="p-3 bg-white/2 rounded-xl text-center border border-white/5">
                                      <p className="text-[10px] text-zinc-400 animate-pulse flex items-center justify-center gap-1.5 font-light">
                                        <Loader2 size={12} className="animate-spin text-indigo-400" />
                                        <span>Esperando la decisión grupal...</span>
                                      </p>
                                    </div>
                                  )}
                                </>
                              );
                            }
                            
                            return (
                              <>
                                <div className="flex items-center justify-between mb-3 border-b border-white/5 pb-2">
                                  <span className="text-[9px] text-indigo-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
                                    <HelpCircle size={12} />
                                    <span>Pregunta Activa</span>
                                  </span>
                                  <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                                    canSubmit ? "bg-indigo-500/25 text-indigo-300 animate-pulse" : "bg-zinc-800 text-zinc-500"
                                  }`}>
                                    {isRevealed ? "Revelado" : hasSubmitted ? "Respondido" : "¡Responde!"}
                                  </span>
                                </div>

                                <h4 className="text-sm font-bold text-zinc-100 leading-snug mb-4">
                                  {q.question}
                                </h4>

                                <div className="flex flex-col gap-2.5">
                                  {q.options.map(opt => {
                                    const isSelected = myChoice === opt.key;
                                    const isCorrectOption = opt.key === q.correct;
                                    
                                    let btnStyle = "border-white/5 bg-white/2 text-zinc-300";
                                    let iconNode = (
                                      <div className="w-5 h-5 rounded-full border border-white/10 flex items-center justify-center text-[10px] font-bold bg-white/5 text-zinc-400">
                                        {opt.key}
                                      </div>
                                    );

                                    if (!isRevealed) {
                                      if (isSelected) {
                                        btnStyle = "border-indigo-500 bg-indigo-500/10 text-indigo-200 glow-purple";
                                        iconNode = (
                                          <div className="w-5 h-5 rounded-full border-2 border-indigo-400 bg-indigo-500/25 flex items-center justify-center text-[10px] font-bold text-indigo-300">
                                            {opt.key}
                                          </div>
                                        );
                                      }
                                    } else {
                                      if (isCorrectOption) {
                                        btnStyle = "bg-green-500/10 border-green-500 text-green-200 glow-green-border font-medium";
                                        iconNode = (
                                          <div className="w-5 h-5 rounded-full bg-green-500/20 border border-green-400 text-green-400 flex items-center justify-center">
                                            <Check size={10} strokeWidth={3} />
                                          </div>
                                        );
                                      } else if (isSelected && !isCorrectOption) {
                                        btnStyle = "bg-red-500/10 border-red-500 text-red-200 glow-red-border";
                                        iconNode = (
                                          <div className="w-5 h-5 rounded-full bg-red-500/20 border border-red-400 text-red-400 flex items-center justify-center">
                                            <XCircle size={10} />
                                          </div>
                                        );
                                      } else {
                                        btnStyle = "opacity-30 border-white/5 bg-white/2 text-zinc-500";
                                      }
                                    }

                                    return (
                                      <button
                                        key={opt.key}
                                        disabled={!canSubmit}
                                        onClick={() => handleSelectOption(opt.key)}
                                        className={`w-full p-3 rounded-xl border flex items-center justify-between text-left text-xs transition-all duration-300 ${
                                          canSubmit ? "cursor-pointer hover:bg-white/5" : "cursor-not-allowed"
                                        } ${btnStyle}`}
                                      >
                                        <div className="flex items-center gap-2.5 pr-2">
                                          {iconNode}
                                          <span className="font-light">{opt.text}</span>
                                        </div>
                                      </button>
                                    );
                                  })}
                                </div>

                                {hasSubmitted && !isRevealed && (
                                  <p className="text-[10px] text-green-400/80 text-center mt-3 font-light italic">
                                    ✓ Respuesta enviada. Esperando a los demás equipos...
                                  </p>
                                )}
                              </>
                            );
                          })()
                        }
                      </div>
                    )}
                  </motion.div>
                )}

                  {/* Closing Podium View for Players */}
                  {gameState === "closing" && (
                    <motion.div
                      key="player-closing"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="w-full glass-panel p-6 rounded-3xl border border-white/5 text-center flex flex-col items-center"
                    >
                      <Trophy size={40} className="text-yellow-400 animate-bounce mb-3" />
                      <h3 className="text-lg font-bold text-zinc-100 mb-1">¡Dinámica Finalizada!</h3>
                      <p className="text-xs text-zinc-400 font-light mb-6">El presentador está mostrando los resultados en grande.</p>

                      {teams.length > 0 && (
                        <div className="w-full flex flex-col gap-2 text-left mb-6">
                          <span className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold block pl-1">Clasificación Final</span>
                          {[...teams]
                            .sort((a, b) => b.score - a.score)
                            .map((t, idx) => {
                              const isMyTeam = myTeam?.id === t.id;
                              return (
                                <div 
                                  key={t.id} 
                                  className={`flex justify-between items-center p-3 rounded-xl border ${
                                    isMyTeam ? "border-indigo-500/50 bg-indigo-500/10" : "border-white/5 bg-white/2"
                                  }`}
                                >
                                  <div className="flex items-center gap-2.5">
                                    <span className="text-xs font-bold text-zinc-500">#{idx + 1}</span>
                                    <span className="text-xs font-semibold text-zinc-200">{t.name}</span>
                                  </div>
                                  <span className="text-xs font-bold text-indigo-300">{t.score} Pts</span>
                                </div>
                              );
                            })}
                        </div>
                      )}

                      {/* Congratulate if they won */}
                      {teams.length > 0 && myTeam && (() => {
                        const winner = [...teams].sort((a, b) => b.score - a.score)[0];
                        if (winner.id === myTeam.id) {
                          return (
                            <div className="p-3 rounded-xl bg-green-500/15 border border-green-500/30 text-green-400 text-xs font-bold flex items-center gap-1.5">
                              <Sparkles size={14} />
                              <span>¡Felicidades! Tu equipo ganó el primer lugar.</span>
                            </div>
                          );
                        } else {
                          return (
                            <p className="text-xs text-zinc-500">¡Buen esfuerzo en equipo!</p>
                          );
                        }
                      })()}
                    </motion.div>
                  )}

                </AnimatePresence>
              )}
            </motion.div>
          )}

          {/* ========================================================
              ROLE: PRESENTADOR (LAPTOP VIEWS)
             ======================================================== */}
          {role === "presenter" && gameState === "home" && (
            <motion.div
              key="presenter-lobby"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
            >
              {/* Left: Titles & Join Lobby */}
              <div className="lg:col-span-7 flex flex-col items-center lg:items-start text-center lg:text-left">
                <div className="mb-6 inline-flex items-center gap-2 px-3 py-1 rounded-full border border-indigo-500/20 bg-indigo-500/5 text-indigo-400 text-xs font-medium uppercase tracking-widest shadow-[0_0_15px_rgba(99,102,241,0.1)]">
                  <Sparkles size={12} />
                  Actividad de Cierre
                </div>

                <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight mb-6 bg-clip-text text-transparent bg-gradient-to-r from-blue-300 via-indigo-300 to-violet-300 leading-tight">
                  Dinámica de Grupos:<br />El Reto Final
                </h1>

                {/* Real-time joined lobby */}
                <div className="w-full max-w-xl glass-panel p-5 rounded-2xl border border-white/5 text-left mb-6">
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-2">
                      <Users size={14} className="text-indigo-400" />
                      <span>Alumnos en el Lobby</span>
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-indigo-500/20 border border-indigo-500/30 text-[10px] text-indigo-300 font-bold">
                      {participants.length} Unidos
                    </span>
                  </div>

                  {participants.length === 0 ? (
                    <div className="py-6 text-center text-xs text-zinc-500 font-light border border-dashed border-white/5 rounded-xl">
                      Esperando a que los participantes escaneen el QR y se unan...
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto pr-1">
                      {participants.map((name, i) => (
                        <motion.span 
                          key={i} 
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className="px-2.5 py-1 rounded-full bg-white/5 border border-white/5 text-xs text-zinc-300 font-light"
                        >
                          {name}
                        </motion.span>
                      ))}
                    </div>
                  )}
                </div>

                <motion.button
                  onClick={handleStartActivityAutomatic}
                  disabled={participants.length === 0}
                  whileHover={participants.length > 0 ? { scale: 1.04, boxShadow: "0 0 30px 4px rgba(99, 102, 241, 0.4)" } : {}}
                  whileTap={participants.length > 0 ? { scale: 0.98 } : {}}
                  className="px-8 py-4 bg-gradient-to-r from-indigo-600 to-violet-600 rounded-full font-bold text-base tracking-wider shadow-[0_0_20px_2px rgba(99, 102, 241, 0.2)] hover:from-indigo-500 hover:to-violet-500 transition-all flex items-center gap-3 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <span>INICIAR ACTIVIDAD</span>
                  <Play size={16} fill="currentColor" />
                </motion.button>
              </div>

              {/* Right: QR Access Card */}
              <div className="lg:col-span-5 flex flex-col items-center">
                <div className="glass-panel p-6 rounded-3xl border border-white/5 shadow-2xl w-full max-w-sm text-center relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-violet-500 to-transparent"></div>
                  
                  <div className="flex items-center justify-center gap-2 mb-4 text-xs font-bold text-zinc-400 uppercase tracking-widest">
                    <QrCode size={14} className="text-violet-400" />
                    <span>Acceso Alumnos</span>
                  </div>

                  {qrUrl ? (
                    <div className="bg-white p-4 rounded-2xl inline-block shadow-inner mb-4 border border-zinc-200">
                      <QRCodeSVG value={qrUrl} size={150} />
                    </div>
                  ) : (
                    <div className="w-[182px] h-[182px] rounded-2xl bg-zinc-800 animate-pulse mb-4 inline-block"></div>
                  )}

                  <p className="text-xs text-zinc-400 font-light max-w-xs mx-auto leading-relaxed mb-3">
                    Escanea este código QR con tu celular para ingresar a la sala y unirte a un equipo.
                  </p>

                  <p className="text-[10px] text-indigo-400 font-mono break-all mb-4">
                    {qrUrl}
                  </p>

                  {/* Manual Local IP Config if on Localhost */}
                  {showIpSetup && (
                    <div className="border-t border-white/5 pt-4 text-left">
                      <button 
                        onClick={() => setShowIpSetup(false)}
                        className="text-[10px] text-zinc-500 flex items-center gap-1 hover:text-zinc-300 transition-colors mx-auto"
                      >
                        <Settings size={10} />
                        <span>Ocultar Configuración de Red</span>
                      </button>
                      <div className="mt-3">
                        <label className="text-[9px] text-zinc-500 font-bold uppercase tracking-wider block mb-1">
                          IP de Red (Consola Next.js)
                        </label>
                        <div className="flex gap-2">
                          <input 
                            type="text" 
                            placeholder="ej: 10.3.20.133"
                            value={networkIp}
                            onChange={(e) => setNetworkIp(e.target.value)}
                            className="bg-zinc-950/40 border border-white/10 rounded-lg px-2.5 py-1 text-xs text-zinc-300 focus:outline-none focus:border-violet-500 flex-1 font-mono"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* Bypassed Setup screen */}

          {/* PRESENTER GAME / WHEEL DASHBOARD */}
          {gameState === "wheel" && role === "presenter" && (
           <motion.div
              key="presenter-wheel"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full flex flex-col items-center relative"
            >
              {/* Epic overlay for the last question transition */}
              {showLastQuestionIntro && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.1 }}
                  className="absolute inset-0 bg-[#060415]/95 z-50 flex flex-col items-center justify-center p-6 text-center backdrop-blur-md rounded-3xl"
                >
                  <div className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] rounded-full bg-pink-500/20 blur-[150px] pointer-events-none animate-pulse-slow"></div>
                  <div className="absolute bottom-[-10%] right-[-10%] w-[50vw] h-[50vw] rounded-full bg-indigo-500/20 blur-[150px] pointer-events-none animate-pulse-slow"></div>
                  
                  <motion.div
                    animate={{ scale: [1, 1.08, 1], rotate: [0, -1, 1, 0] }}
                    transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
                    className="flex flex-col items-center gap-4 z-10"
                  >
                    <div className="w-16 h-16 rounded-3xl bg-pink-500/10 border border-pink-500/30 flex items-center justify-center text-pink-400 shadow-[0_0_30px_rgba(236,72,153,0.3)] mb-4">
                      <Sparkles size={36} className="animate-pulse" />
                    </div>
                    <span className="text-xs font-black text-pink-400 tracking-[0.3em] uppercase">Ronda Final</span>
                    <h2 className="text-4xl sm:text-5xl font-black text-zinc-100 uppercase tracking-wide leading-tight mb-2">
                      ¡Vamos,<br />Última Pregunta!
                    </h2>
                    <p className="text-xs text-zinc-400 font-light max-w-sm">
                      Preparando el reto final: <span className="font-semibold text-indigo-300">{remainingQuestions[0]?.title}</span>...
                    </p>
                    <div className="w-24 h-1 bg-zinc-800 rounded-full overflow-hidden mt-4">
                      <div className="h-full bg-gradient-to-r from-pink-500 to-indigo-500 w-full animate-pulse"></div>
                    </div>
                  </motion.div>
                </motion.div>
              )}


              <div className="text-center mb-6">
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-100 mb-1">
                  El Tablero de Control
                </h2>
                <p className="text-xs text-zinc-400 max-w-md mx-auto">
                  Gira la ruleta para seleccionar un reto al azar, o elige una tarjeta directamente de la lista.
                </p>
              </div>

              {/* Content Grid layout: Wheel + Cards/Leaderboard */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 w-full items-center">
                
                {/* Left Side: Roulette Spinner */}
                <div className="lg:col-span-7 flex flex-col items-center">
                  
                  {/* Wheel canvas */}
                  <div className="relative w-72 h-72 sm:w-[360px] sm:h-[360px] lg:w-[450px] lg:h-[450px] select-none">
                    <div className="absolute inset-0 rounded-full border-4 border-violet-500/20 blur-md pointer-events-none"></div>
                    <div className="absolute inset-[-4px] rounded-full border border-white/10 shadow-[0_0_40px_rgba(99,102,241,0.15)] pointer-events-none"></div>

                    <div
                      className="w-full h-full rounded-full overflow-hidden shadow-2xl"
                      style={{
                        transform: `rotate(${wheelRotation}deg)`,
                        transition: spinning ? "transform 4.2s cubic-bezier(0.15, 0.85, 0.18, 1)" : "none"
                      }}
                    >
                      <svg viewBox="0 0 100 100" className="w-full h-full">
                        {(() => {
                          const remainingCount = remainingQuestions.length;
                          const step = 360 / Math.max(1, remainingCount);
                          
                          return remainingQuestions.map((q, idx) => {
                            const startAngle = idx * step;
                            const endAngle = (idx + 1) * step;
                            const x1 = 50 + 50 * Math.sin(startAngle * Math.PI / 180);
                            const y1 = 50 - 50 * Math.cos(startAngle * Math.PI / 180);
                            const x2 = 50 + 50 * Math.sin(endAngle * Math.PI / 180);
                            const y2 = 50 - 50 * Math.cos(endAngle * Math.PI / 180);
                            
                            const pathD = `M 50 50 L ${x1.toFixed(2)} ${y1.toFixed(2)} A 50 50 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`;
                            
                            const midAngle = startAngle + step / 2;
                            const tx = 50 + 26 * Math.sin(midAngle * Math.PI / 180);
                            const ty = 50 - 26 * Math.cos(midAngle * Math.PI / 180);
                            
                            return (
                              <g key={q.id}>
                                <path 
                                  d={pathD} 
                                  fill={q.sectorColor} 
                                  fillOpacity={0.85}
                                  stroke="#060415" 
                                  strokeWidth="0.8" 
                                />
                                <text 
                                  x={tx.toFixed(2)} 
                                  y={ty.toFixed(2)} 
                                  fill="#fff" 
                                  fontSize="5.5" 
                                  fontWeight="bold" 
                                  textAnchor="middle"
                                >
                                  Reto {q.id}
                                </text>
                              </g>
                            );
                          });
                        })()}
                      </svg>

                      <div className="absolute inset-[38%] rounded-full bg-[#09081a] border-2 border-white/10 flex items-center justify-center shadow-2xl">
                        <div className="w-5 h-5 rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 shadow-[0_0_12px_rgba(99,102,241,0.8)]"></div>
                      </div>
                    </div>

                    <div className="absolute top-[-14px] left-1/2 -translate-x-1/2 z-10 pointer-events-none flex flex-col items-center">
                      <div className="w-0 h-0 border-l-[12px] border-l-transparent border-r-[12px] border-r-transparent border-t-[20px] border-t-pink-500 drop-shadow-md"></div>
                      <div className="w-2.5 h-2.5 rounded-full bg-white absolute top-[-5px]"></div>
                    </div>
                  </div>

                  {/* Wheel Action controls */}
                  <div className="mt-6 text-center flex flex-col items-center">
                    <p className={`text-xs font-semibold tracking-wide mb-3 transition-all duration-300 ${spinning ? "text-indigo-400 animate-pulse" : "text-zinc-400"}`}>
                      {wheelMessage}
                    </p>
                    
                    <button
                      onClick={spinRoulette}
                      disabled={spinning || remainingQuestions.length === 0}
                      className="px-8 py-3 bg-gradient-to-r from-violet-600 to-pink-600 rounded-full font-bold text-xs tracking-widest shadow-lg hover:from-violet-500 hover:to-pink-500 transition-all disabled:opacity-40 disabled:cursor-not-allowed hover:shadow-[0_0_20px_rgba(236,72,153,0.3)] select-none cursor-pointer"
                    >
                      {spinning ? "GIRANDO..." : "GIRAR RULETA"}
                    </button>
                  </div>
                </div>

                {/* Right Side: Leaderboard or Cards List */}
                <div className="lg:col-span-5 flex flex-col gap-5 w-full">
                  
                  {/* Leaderboard Section if in Teams mode */}
                  {gameMode === "teams" && teams.length > 0 && (
                    <div className="glass-panel p-4 rounded-2xl border border-white/5 shadow-xl flex flex-col gap-3">
                      <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-widest pl-1 flex items-center gap-1.5">
                        <Trophy size={14} className="text-yellow-400 animate-bounce" />
                        <span>Tabla de Posiciones</span>
                      </h3>
                      
                      <div className="flex flex-col gap-2.5 mt-1">
                        {[...teams]
                          .sort((a, b) => b.score - a.score)
                          .map((t, idx) => (
                            <div 
                              key={t.id} 
                              className="flex justify-between items-center p-3 rounded-xl border border-white/5 bg-white/2 transition-all relative overflow-hidden"
                            >
                              <div className="flex items-center gap-3">
                                <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                                  idx === 0 ? "bg-yellow-500/20 text-yellow-300 border border-yellow-500/30" : "bg-zinc-800 text-zinc-400"
                                }`}>
                                  {idx + 1}
                                </div>
                                <div>
                                  <div className="text-xs font-bold text-zinc-200">{t.name}</div>
                                  <div className="text-[9px] text-zinc-500 truncate max-w-[160px]">{t.members.join(", ")}</div>
                                </div>
                              </div>
                              <span className="text-sm font-extrabold text-indigo-300 pr-1">{t.score} Pts</span>
                            </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Standard Cards lists */}
                  <div className="flex flex-col gap-3 w-full">
                    <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-widest pl-1">
                      Retos Disponibles
                    </h3>
                    
                    {QUESTIONS.map((q) => {
                      const isAnswered = answeredIds.includes(q.id);
                      const QIcon = q.icon;
                      return (
                        <div
                          key={q.id}
                          onClick={() => selectQuestionDirectly(q)}
                          className={`p-3.5 rounded-2xl glass-panel relative flex items-center justify-between transition-all select-none border border-white/5 ${
                            isAnswered
                              ? "opacity-50 border-green-500/10 cursor-not-allowed bg-green-950/5"
                              : spinning
                              ? "opacity-60 cursor-not-allowed"
                              : "glass-panel-hover cursor-pointer"
                          }`}
                        >
                          <div className="flex items-center gap-3.5">
                            <div className={`p-2.5 rounded-xl bg-gradient-to-br ${isAnswered ? "from-green-500/10 to-green-500/5 text-green-400" : q.color} border border-white/5`}>
                              <QIcon size={18} />
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="text-[9px] text-zinc-500 uppercase tracking-wider font-bold">RETO {q.id}</span>
                                {isAnswered && (
                                  <span className="px-2 py-0.5 rounded-full bg-green-500/10 text-[8px] font-bold text-green-400 border border-green-500/20">Completado</span>
                                )}
                              </div>
                              <h4 className="text-xs font-bold text-zinc-200 mt-0.5">{q.title}</h4>
                            </div>
                          </div>

                          <div>
                            {isAnswered ? (
                              <div className="p-1.5 rounded-full bg-green-500/15 border border-green-500/30 text-green-400">
                                <Check size={12} />
                              </div>
                            ) : (
                              <div className={`p-1.5 rounded-full bg-white/5 border border-white/10 text-zinc-400 group-hover:text-white ${spinning ? "" : "hover:bg-white/10"}`}>
                                <Play size={10} fill="currentColor" />
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Summary progress bar */}
                  <div className="p-4 rounded-2xl bg-white/5 border border-white/5 backdrop-blur-md">
                    <div className="flex justify-between items-center text-[10px] text-zinc-400 font-bold mb-2">
                      <span>Progreso de Actividad</span>
                      <span>{answeredIds.length} de {QUESTIONS.length} Retos</span>
                    </div>
                    <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-indigo-500 to-pink-500 transition-all duration-500"
                        style={{ width: `${(answeredIds.length / QUESTIONS.length) * 100}%` }}
                      ></div>
                    </div>

                    {answeredIds.length === QUESTIONS.length && (
                      <motion.button
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        onClick={() => {
                          setGameState("closing");
                          syncPresenterState({ gameState: "closing" });
                        }}
                        className="w-full mt-4 py-2.5 bg-green-600 hover:bg-green-500 text-white font-bold text-xs tracking-wider rounded-xl transition-all shadow-[0_0_15px_rgba(34,197,94,0.2)] flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <span>VER RESULTADOS Y GANADORES</span>
                        <ArrowRight size={14} />
                      </motion.button>
                    )}
                  </div>

                </div>

              </div>
            </motion.div>
          )}

          {/* PRESENTER ACTIVE QUESTION SCREEN */}
          {gameState === "question" && selectedQuestion && role === "presenter" && (
            <motion.div
              key="presenter-question"
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
              className="w-full max-w-3xl flex flex-col items-center"
            >
              
              {/* Back button */}
              <div className="w-full flex justify-between items-center mb-6 px-1">
                <button
                  onClick={async () => {
                    playClickSound();
                    setGameState("wheel");
                    await syncPresenterState({ gameState: "wheel" });
                  }}
                  disabled={isRevealed}
                  className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white transition-colors disabled:opacity-30 disabled:cursor-not-allowed select-none cursor-pointer"
                >
                  <ChevronLeft size={16} />
                  <span>Volver al Tablero</span>
                </button>
                <div className="text-xs font-bold text-zinc-500 tracking-wider">
                  PREGUNTA ACTIVA
                </div>
              </div>

              {/* Main quiz Card */}
              <div className="w-full glass-panel p-6 sm:p-8 rounded-3xl relative overflow-hidden border border-white/5 shadow-2xl mb-6">
                <div 
                  className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-transparent via-indigo-500 to-transparent opacity-80"
                  style={{ boxShadow: `0 0 20px 2px ${selectedQuestion.glowColor}` }}
                ></div>

                <div className="flex flex-col items-center text-center">
                  <div className={`p-4 rounded-2xl bg-gradient-to-br ${selectedQuestion.color} border border-white/10 mb-5 shadow-inner`}>
                    {React.createElement(selectedQuestion.icon, { size: 32, className: "text-indigo-300" })}
                  </div>

                  <span className="text-[10px] text-indigo-400 font-bold uppercase tracking-widest mb-2">
                    {selectedQuestion.title}
                  </span>

                  <h3 className="text-xl sm:text-2xl font-bold text-zinc-100 max-w-2xl leading-snug px-2">
                    {selectedQuestion.question}
                  </h3>
                </div>

                {/* Multiple choice Options */}
                <div className="mt-8 flex flex-col gap-3.5 w-full">
                  {selectedQuestion.options.map((opt) => {
                    const isCorrectOption = opt.key === selectedQuestion.correct;
                    
                    let btnStyle = "border-white/5 bg-white/3 hover:bg-white/5 hover:border-white/10 text-zinc-300";
                    let iconNode = (
                      <div className="w-6 h-6 rounded-full border border-white/10 flex items-center justify-center text-xs font-bold bg-white/5 text-zinc-400">
                        {opt.key}
                      </div>
                    );

                    if (isRevealed) {
                      if (isCorrectOption) {
                        btnStyle = "bg-green-500/10 border-green-500 text-green-200 glow-green-border font-medium";
                        iconNode = (
                          <div className="w-6 h-6 rounded-full bg-green-500/20 border-2 border-green-400 text-green-400 flex items-center justify-center">
                            <Check size={12} strokeWidth={3} />
                          </div>
                        );
                      } else {
                        btnStyle = "opacity-30 border-white/5 bg-white/2 text-zinc-500 cursor-not-allowed";
                      }
                    }

                    return (
                      <button
                        key={opt.key}
                        disabled={true}
                        className={`w-full p-4 rounded-xl border flex items-center justify-between text-left text-sm sm:text-base transition-all select-none duration-300 ${btnStyle}`}
                      >
                        <div className="flex items-center gap-3.5 pr-2">
                          {iconNode}
                          <span className="font-light tracking-wide">{opt.text}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Submissions dashboard for teams */}
              {gameMode === "teams" && teams.length > 0 && (
                <div className="w-full glass-panel p-5 rounded-2xl border border-white/5 text-left mb-6">
                  <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider block mb-3 pl-1">
                    Respuestas de los Equipos
                  </span>
                  <div className="flex flex-col gap-2.5">
                    {teams.map(t => {
                      const choice = teamSubmissions[t.id];
                      const hasAnswered = !!choice;
                      const isCorrect = choice === selectedQuestion.correct;
                      
                      return (
                        <div key={t.id} className="flex justify-between items-center p-3 rounded-xl border border-white/5 bg-white/2">
                          <div className="flex items-center gap-2.5">
                            <span className={`w-2.5 h-2.5 rounded-full ${t.pill}`}></span>
                            <span className="text-xs font-bold text-zinc-200">{t.name}</span>
                          </div>
                          
                          <div className="flex items-center gap-2">
                            {!isRevealed ? (
                              hasAnswered ? (
                                <span className="text-[10px] text-green-400 font-bold bg-green-500/10 border border-green-500/20 px-2 py-0.5 rounded-full flex items-center gap-1">
                                  <Check size={10} />
                                  <span>Listo</span>
                                </span>
                              ) : (
                                <span className="text-[10px] text-zinc-500 font-medium bg-white/5 border border-white/5 px-2 py-0.5 rounded-full animate-pulse">
                                  Pensando...
                                </span>
                              )
                            ) : (
                              hasAnswered ? (
                                <span className={`text-xs font-extrabold px-3 py-1 rounded-lg ${
                                  isCorrect 
                                    ? "bg-green-500/15 border border-green-500/30 text-green-300" 
                                    : "bg-red-500/15 border border-red-500/30 text-red-300"
                                }`}>
                                  Opción {choice} {isCorrect ? "✓" : "✗"}
                                </span>
                              ) : (
                                <span className="text-xs font-bold text-zinc-600 italic">No respondió</span>
                              )
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Presenter action buttons and countdown display */}
              <div className="w-full flex flex-col items-center gap-4 mt-2 px-1">
                {!isRevealed ? (
                  autoRevealCountdown !== null ? (
                    <motion.div 
                      initial={{ scale: 0.9, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="text-center p-4 bg-gradient-to-r from-pink-500/10 to-indigo-500/10 border border-indigo-500/30 rounded-2xl animate-pulse shadow-[0_0_20px_rgba(99,102,241,0.2)] w-full max-w-md flex flex-col items-center gap-1.5"
                    >
                      <span className="text-xs font-black text-pink-400 tracking-widest uppercase flex items-center gap-1.5">
                        <Sparkles size={14} className="text-pink-400 animate-bounce" />
                        <span>¡TODOS RESPONDIDOS!</span>
                      </span>
                      <span className="text-xs font-bold text-indigo-200 tracking-wider">
                        Revelando en <span className="text-sm font-extrabold text-white">{autoRevealCountdown}</span> segundos...
                      </span>
                      <div className="w-full h-1 bg-zinc-800/80 rounded-full mt-2 overflow-hidden w-40">
                        <div 
                          className="h-full bg-pink-500 transition-all duration-1000"
                          style={{ width: `${(autoRevealCountdown / 2) * 100}%` }}
                        ></div>
                      </div>
                    </motion.div>
                  ) : (
                    <button
                      onClick={revealAnswer}
                      disabled={Object.keys(teamSubmissions).length === 0}
                      className="px-10 py-3.5 bg-indigo-600 text-white font-bold text-sm tracking-widest rounded-full shadow-lg hover:bg-indigo-500 transition-all disabled:opacity-40 disabled:cursor-not-allowed select-none cursor-pointer"
                    >
                      REVELAR RESPUESTAS
                    </button>
                  )
                ) : (
                  <motion.div 
                    initial={{ scale: 0.95, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="flex flex-col items-center w-full"
                  >
                    {countdown !== null && (
                      <AnimatePresence>
                        <motion.div 
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="fixed inset-0 bg-[#060415]/85 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                        >
                          <motion.div 
                            initial={{ scale: 0.9, y: 20 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.9, y: 20 }}
                            className="bg-[#0b0a1f] border border-white/10 p-8 rounded-3xl max-w-sm w-full text-center shadow-2xl flex flex-col items-center gap-6 relative overflow-hidden"
                          >
                            <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-emerald-500 to-indigo-500"></div>
                            
                            <div className="flex flex-col items-center gap-2">
                              <span className="text-[10px] font-black text-indigo-400 tracking-[0.25em] uppercase animate-pulse">Siguiente Reto</span>
                              <h3 className="text-2xl font-black text-zinc-100 uppercase tracking-wide">
                                Girando en {countdown} s
                              </h3>
                              <p className="text-[10px] text-zinc-400 font-light">
                                Preparando la ruleta para seleccionar el siguiente reto.
                              </p>
                            </div>

                            <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-gradient-to-r from-emerald-500 to-indigo-500 transition-all duration-1000"
                                style={{ width: `${(countdown / 3) * 100}%` }}
                              ></div>
                            </div>

                            <button
                              onClick={nextStep}
                              className="w-full py-3.5 bg-gradient-to-r from-emerald-600 to-indigo-600 text-white font-bold text-xs tracking-widest rounded-full shadow-lg hover:shadow-[0_0_20px_rgba(16,185,129,0.2)] transition-all flex items-center justify-center gap-2 cursor-pointer select-none"
                            >
                              <span>SALTAR ESPERA</span>
                              <ArrowRight size={14} />
                            </button>
                          </motion.div>
                        </motion.div>
                      </AnimatePresence>
                    )}
                  </motion.div>
                )}
              </div>
            </motion.div>
          )}

          {/* PRESENTER CLOSING SCREEN (PODIUM) */}
          {gameState === "closing" && role === "presenter" && (
            <motion.div
              key="presenter-closing"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="text-center flex flex-col items-center max-w-4xl w-full"
            >
              
              {/* Trophy and congrats */}
              <div className="flex flex-col items-center mb-6">
                <motion.div
                  initial={{ rotate: -15, scale: 0.8 }}
                  animate={{ rotate: 0, scale: 1 }}
                  transition={{ type: "spring", stiffness: 120, delay: 0.1 }}
                  className="relative p-6 rounded-full bg-gradient-to-br from-indigo-500/10 to-violet-500/5 border border-indigo-500/20 shadow-[0_0_40px_rgba(99,102,241,0.1)] mb-4"
                >
                  <Trophy size={48} className="text-yellow-400" />
                  <motion.div 
                    animate={{ scale: [1, 1.2, 1], rotate: [0, 15, 0] }}
                    transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                    className="absolute top-2 right-2 text-pink-400"
                  >
                    <Sparkles size={16} />
                  </motion.div>
                </motion.div>

                {gameMode === "teams" && teams.length > 0 ? (
                  <>
                    <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight mb-2 bg-clip-text text-transparent bg-gradient-to-r from-yellow-300 via-indigo-300 to-teal-300 px-2 leading-tight">
                      ¡Felicidades, {([...teams].sort((a, b) => b.score - a.score)[0]).name}!
                    </h2>
                    <p className="text-xs sm:text-sm text-zinc-400 font-bold uppercase tracking-wider">
                      Ganadores del Reto de Dinámica de Grupos
                    </p>
                  </>
                ) : (
                  <>
                    <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight mb-2 bg-clip-text text-transparent bg-gradient-to-r from-green-300 via-teal-300 to-indigo-300 px-2">
                      ¡Actividad Finalizada!
                    </h2>
                    <p className="text-xs sm:text-sm text-zinc-400 font-bold uppercase tracking-wider">
                      Resumen General de Resultados
                    </p>
                  </>
                )}
              </div>

              {/* Dynamic 3D Podium for Teams */}
              {gameMode === "teams" && teams.length > 0 ? (
                <div className="w-full max-w-lg mx-auto py-8 mb-10 flex flex-col items-center">
                  <div className="flex items-end justify-center w-full gap-4 px-4 h-48 sm:h-56 relative select-none">
                    
                    {(() => {
                      const sorted = [...teams].sort((a, b) => b.score - a.score);
                      const first = sorted[0];
                      const second = sorted[1];
                      const third = sorted[2];
                      
                      return (
                        <>
                          {/* 2nd Place Column */}
                          {second && (
                            <motion.div 
                              initial={{ height: 0 }}
                              animate={{ height: "60%" }}
                              transition={{ delay: 0.4, duration: 0.8, ease: "easeOut" }}
                              className="w-24 sm:w-28 bg-zinc-800/60 border border-zinc-700/50 backdrop-blur-md rounded-t-2xl flex flex-col justify-between items-center py-4 relative shadow-2xl"
                            >
                              <div className="absolute top-[-45px] text-center w-full">
                                <span className="w-6 h-6 rounded-full bg-zinc-700 text-zinc-300 border border-zinc-500/30 flex items-center justify-center font-bold text-[10px] mx-auto mb-1">
                                  2
                                </span>
                                <span className="text-[10px] font-bold text-zinc-300 truncate block px-2">{second.name}</span>
                              </div>
                              <span className="text-zinc-500 text-[10px] uppercase font-bold tracking-wider">Plata</span>
                              <span className="text-sm font-extrabold text-zinc-300">{second.score} Pts</span>
                            </motion.div>
                          )}

                          {/* 1st Place Column (Center) */}
                          {first && (
                            <motion.div 
                              initial={{ height: 0 }}
                              animate={{ height: "85%" }}
                              transition={{ delay: 0.2, duration: 0.8, ease: "easeOut" }}
                              className="w-24 sm:w-28 bg-indigo-950/40 border border-indigo-500/20 backdrop-blur-md rounded-t-2xl flex flex-col justify-between items-center py-4 relative shadow-[0_0_30px_rgba(99,102,241,0.2)]"
                            >
                              <div className="absolute top-[-55px] text-center w-full">
                                <Trophy size={16} className="text-yellow-400 mx-auto mb-0.5 animate-bounce" />
                                <span className="w-6 h-6 rounded-full bg-yellow-500 text-yellow-950 border border-yellow-300/50 flex items-center justify-center font-bold text-[10px] mx-auto mb-1 shadow-md">
                                  1
                                </span>
                                <span className="text-[11px] font-extrabold text-yellow-300 truncate block px-2">{first.name}</span>
                              </div>
                              <span className="text-yellow-500/70 text-[10px] uppercase font-bold tracking-wider">Oro</span>
                              <span className="text-base font-extrabold text-yellow-300">{first.score} Pts</span>
                            </motion.div>
                          )}

                          {/* 3rd Place Column */}
                          {third && (
                            <motion.div 
                              initial={{ height: 0 }}
                              animate={{ height: "45%" }}
                              transition={{ delay: 0.6, duration: 0.8, ease: "easeOut" }}
                              className="w-24 sm:w-28 bg-zinc-800/40 border border-zinc-700/30 backdrop-blur-md rounded-t-2xl flex flex-col justify-between items-center py-4 relative shadow-2xl"
                            >
                              <div className="absolute top-[-45px] text-center w-full">
                                <span className="w-6 h-6 rounded-full bg-amber-800 text-amber-300 border border-amber-600/30 flex items-center justify-center font-bold text-[10px] mx-auto mb-1">
                                  3
                                </span>
                                <span className="text-[10px] font-bold text-amber-400 truncate block px-2">{third.name}</span>
                              </div>
                              <span className="text-amber-600/70 text-[10px] uppercase font-bold tracking-wider">Bronce</span>
                              <span className="text-xs font-extrabold text-amber-300">{third.score} Pts</span>
                            </motion.div>
                          )}
                        </>
                      );
                    })()}
                  </div>
                </div>
              ) : (
                /* Individual Mode Score Card */
                <div className="glass-panel py-4 px-8 rounded-2xl border border-white/5 mb-8 shadow-2xl inline-block mx-auto">
                  <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold block mb-1">Puntuación del Salón</span>
                  <span className="text-3xl sm:text-4xl font-extrabold text-white">
                    {individualScore} <span className="text-zinc-500 text-lg sm:text-xl font-normal">/ {QUESTIONS.length} aciertos</span>
                  </span>
                </div>
              )}

              {/* Core Conclusions */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl mx-auto px-4 mb-10 text-left">
                
                {/* Takeaway 1 */}
                <div className="p-4 sm:p-5 rounded-2xl border border-white/5 bg-white/2 backdrop-blur-sm flex gap-4 items-start">
                  <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 mt-0.5">
                    <Users size={18} />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-zinc-200 mb-1">Organización y Roles</h4>
                    <p className="text-xs sm:text-sm text-zinc-400 font-light leading-relaxed">
                      La dinámica de grupos explica cómo las personas se organizan, se comunican y trabajan juntas. Diagnosticar la dinámica permite detectar conflictos y mejorar la participación.
                    </p>
                  </div>
                </div>

                {/* Takeaway 2 */}
                <div className="p-4 sm:p-5 rounded-2xl border border-white/5 bg-white/2 backdrop-blur-sm flex gap-4 items-start">
                  <div className="p-2.5 rounded-xl bg-violet-500/10 text-violet-400 border border-violet-500/20 mt-0.5">
                    <ShieldCheck size={18} />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-zinc-200 mb-1">Diagnóstico del Desempeño</h4>
                    <p className="text-xs sm:text-sm text-zinc-400 font-light leading-relaxed">
                      Evaluar las dinámicas grupales permite optimizar los roles de liderazgo, generar confianza en los integrantes y elevar sustancialmente el desempeño global.
                    </p>
                  </div>
                </div>

              </div>

              <p className="text-sm sm:text-base text-indigo-300 font-semibold tracking-wider mb-8 uppercase">
                ¡Gracias por participar!
              </p>

              <button
                onClick={resetGame}
                className="px-8 py-3.5 border border-white/10 bg-white/5 hover:bg-white/10 rounded-full font-bold text-xs tracking-widest text-zinc-300 hover:text-white transition-all flex items-center gap-2 shadow-md cursor-pointer mx-auto"
              >
                <RotateCcw size={14} />
                <span>REINICIAR DINÁMICA</span>
              </button>

            </motion.div>
          )}

        </AnimatePresence>
      </main>
    </div>
  );
}
