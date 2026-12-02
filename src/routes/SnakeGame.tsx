import { useCallback, useEffect, useRef, useState } from "react";

type Point = { x: number; y: number };
type Direction = "up" | "down" | "left" | "right";

const GRID_SIZE = 20;
const STARTING_SNAKE: Point[] = [
  { x: 9, y: 10 },
  { x: 8, y: 10 },
  { x: 7, y: 10 },
];
const DIRECTIONS: Record<Direction, Point> = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};
const OPPOSITE: Record<Direction, Direction> = {
  up: "down",
  down: "up",
  left: "right",
  right: "left",
};

function randomFood(snake: Point[]): Point {
  const freeCells: Point[] = [];
  for (let y = 0; y < GRID_SIZE; y += 1) {
    for (let x = 0; x < GRID_SIZE; x += 1) {
      if (!snake.some((part) => part.x === x && part.y === y)) {
        freeCells.push({ x, y });
      }
    }
  }
  return freeCells[Math.floor(Math.random() * freeCells.length)] ?? { x: 0, y: 0 };
}

export default function SnakeGame() {
  const [snake, setSnake] = useState<Point[]>(STARTING_SNAKE);
  const [food, setFood] = useState<Point>(() => randomFood(STARTING_SNAKE));
  const [direction, setDirection] = useState<Direction>("right");
  const [score, setScore] = useState(0);
  const [started, setStarted] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const directionRef = useRef<Direction>("right");

  const changeDirection = useCallback((next: Direction) => {
    if (next !== OPPOSITE[directionRef.current]) {
      directionRef.current = next;
      setDirection(next);
      setStarted(true);
    }
  }, []);

  const restart = useCallback(() => {
    setSnake(STARTING_SNAKE);
    setFood(randomFood(STARTING_SNAKE));
    setScore(0);
    setDirection("right");
    directionRef.current = "right";
    setGameOver(false);
    setStarted(true);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const keys: Record<string, Direction> = {
        ArrowUp: "up",
        w: "up",
        W: "up",
        ArrowDown: "down",
        s: "down",
        S: "down",
        ArrowLeft: "left",
        a: "left",
        A: "left",
        ArrowRight: "right",
        d: "right",
        D: "right",
      };
      const next = keys[event.key];
      if (next) {
        event.preventDefault();
        changeDirection(next);
      } else if (event.key === "Enter" && gameOver) {
        restart();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [changeDirection, gameOver, restart]);

  useEffect(() => {
    if (!started || gameOver) return;
    const timer = window.setInterval(() => {
      setSnake((current) => {
        const vector = DIRECTIONS[direction];
        const head = { x: current[0].x + vector.x, y: current[0].y + vector.y };
        const eating = head.x === food.x && head.y === food.y;
        const bodyToCheck = eating ? current : current.slice(0, -1);
        const hitWall = head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE;
        const hitSelf = bodyToCheck.some((part) => part.x === head.x && part.y === head.y);

        if (hitWall || hitSelf) {
          setGameOver(true);
          return current;
        }

        const nextSnake = [head, ...current.slice(0, eating ? undefined : -1)];
        if (eating) {
          setScore((value) => value + 10);
          setFood(randomFood(nextSnake));
        }
        return nextSnake;
      });
    }, Math.max(75, 145 - Math.floor(score / 50) * 5));
    return () => window.clearInterval(timer);
  }, [direction, food, gameOver, score, started]);

  return (
    <main style={styles.page}>
      <section style={styles.card} aria-label="Jogo da cobrinha">
        <header style={styles.header}>
          <div>
            <p style={styles.eyebrow}>ARCADE</p>
            <h1 style={styles.title}>Cobrinha</h1>
          </div>
          <div style={styles.scoreBox}>
            <span style={styles.scoreLabel}>PONTOS</span>
            <strong style={styles.score}>{score}</strong>
          </div>
        </header>

        <div style={styles.boardWrap}>
          <div
            style={styles.board}
            role="img"
            aria-label={`Tabuleiro do jogo. Pontuação: ${score}`}
          >
            {Array.from({ length: GRID_SIZE * GRID_SIZE }, (_, index) => {
              const x = index % GRID_SIZE;
              const y = Math.floor(index / GRID_SIZE);
              const isHead = snake[0]?.x === x && snake[0]?.y === y;
              const isSnake = snake.some((part) => part.x === x && part.y === y);
              const isFood = food.x === x && food.y === y;
              return (
                <div
                  key={index}
                  style={{
                    ...styles.cell,
                    ...(isSnake ? (isHead ? styles.head : styles.body) : {}),
                    ...(isFood ? styles.food : {}),
                  }}
                />
              );
            })}
            {!started && !gameOver && (
              <div style={styles.overlay}>
                <span style={styles.overlayIcon}>🐍</span>
                <strong>Pronto para jogar?</strong>
                <span>Use as setas ou WASD para começar</span>
              </div>
            )}
            {gameOver && (
              <div style={styles.overlay}>
                <span style={styles.overlayIcon}>✨</span>
                <strong>Fim de jogo</strong>
                <span>Você fez {score} pontos</span>
                <button style={styles.restartButton} onClick={restart}>Jogar novamente</button>
              </div>
            )}
          </div>
        </div>

        <div style={styles.controls} aria-label="Controles do jogo">
          <button style={styles.directionButton} onClick={() => changeDirection("up")} aria-label="Cima">↑</button>
          <div style={styles.controlRow}>
            <button style={styles.directionButton} onClick={() => changeDirection("left")} aria-label="Esquerda">←</button>
            <button style={styles.directionButton} onClick={() => changeDirection("down")} aria-label="Baixo">↓</button>
            <button style={styles.directionButton} onClick={() => changeDirection("right")} aria-label="Direita">→</button>
          </div>
        </div>
        <p style={styles.hint}>Pegue as maçãs e desvie das paredes e do próprio corpo.</p>
      </section>
      <style>{`@keyframes snake-pulse { 50% { opacity: .7; transform: scale(.86); } }`}</style>
    </main>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: { minHeight: "100vh", boxSizing: "border-box", display: "grid", placeItems: "center", padding: "24px 16px", background: "#0b1220", color: "#f8fafc", fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif" },
  card: { width: "min(100%, 480px)", boxSizing: "border-box", padding: "clamp(20px, 5vw, 32px)", border: "1px solid #263449", borderRadius: 24, background: "#111c2e", boxShadow: "0 24px 70px rgba(0,0,0,.35)" },
  header: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 22 },
  eyebrow: { margin: "0 0 4px", color: "#7dd3a7", fontSize: 11, fontWeight: 800, letterSpacing: ".18em" },
  title: { margin: 0, fontSize: "clamp(26px, 7vw, 34px)", letterSpacing: "-.04em" },
  scoreBox: { minWidth: 76, padding: "9px 14px", border: "1px solid #2c4056", borderRadius: 14, textAlign: "center", background: "#17263a" },
  scoreLabel: { display: "block", color: "#a9b8ca", fontSize: 9, fontWeight: 800, letterSpacing: ".14em" },
  score: { display: "block", marginTop: 2, color: "#86efac", fontSize: 24, lineHeight: 1.1 },
  boardWrap: { padding: 8, borderRadius: 16, background: "#26374b" },
  board: { position: "relative", display: "grid", gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`, aspectRatio: "1", overflow: "hidden", borderRadius: 10, backgroundColor: "#0d1928", backgroundImage: "linear-gradient(rgba(255,255,255,.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.035) 1px, transparent 1px)", backgroundSize: `${100 / GRID_SIZE}% ${100 / GRID_SIZE}%` },
  cell: { zIndex: 1, margin: "10%", borderRadius: 4 },
  head: { background: "#a7f3c5", boxShadow: "0 0 12px rgba(134,239,172,.5)" },
  body: { background: "#4ade80" },
  food: { zIndex: 2, borderRadius: "50%", background: "#fb7185", boxShadow: "0 0 12px rgba(251,113,133,.65)", animation: "snake-pulse 1s infinite" },
  overlay: { position: "absolute", inset: 0, zIndex: 3, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8, padding: 16, textAlign: "center", background: "rgba(8,16,28,.86)", color: "#f8fafc", fontSize: 14 },
  overlayIcon: { fontSize: 36 },
  restartButton: { marginTop: 6, padding: "10px 16px", border: 0, borderRadius: 10, background: "#4ade80", color: "#092012", fontWeight: 800, cursor: "pointer" },
  controls: { display: "flex", flexDirection: "column", alignItems: "center", gap: 8, marginTop: 18 },
  controlRow: { display: "flex", gap: 8 },
  directionButton: { width: 48, height: 42, border: "1px solid #354a62", borderRadius: 12, background: "#1a2a3e", color: "#f8fafc", fontSize: 20, fontWeight: 700, cursor: "pointer", touchAction: "manipulation" },
  hint: { margin: "16px 0 0", color: "#b2c0d1", textAlign: "center", fontSize: 12, lineHeight: 1.5 },
};