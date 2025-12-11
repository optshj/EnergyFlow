import { useRef, useEffect } from 'react';

interface DenseBookGlitchProps {
  texts: string[];
  glitchColors?: string[];
  glitchSpeed?: number;
  centerVignette?: boolean;
  outerVignette?: boolean;
  fontSize?: number;
}

const DenseBookGlitch = ({
  texts,
  glitchColors = ['#73a2e3', '#3E63C2', '#1937e0', '#ff9900'],
  glitchSpeed = 20,
  centerVignette = false,
  outerVignette = true,
  fontSize = 66,
}: DenseBookGlitchProps) => {

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationRef = useRef<number | null>(null);
  
  const letters = useRef<
    {
      char: string;
      realChar: string;
      color: string;
      baseColor: string;
      isGlitching: boolean;
    }[]
  >([]);
  
  const grid = useRef({ columns: 0, rows: 0 });
  const context = useRef<CanvasRenderingContext2D | null>(null);
  const lastGlitchTime = useRef(Date.now());

  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ!@#$&*()-_+=/[]{};:<>0123456789';
  const lettersAndSymbols = Array.from(chars);

  const fullTextStream = texts.map(text => text.replace(/\s+/g, '')).join("");
  const charWidth = fontSize * 1.1; 
  const charHeight = fontSize * 1.1;

  const getRandomChar = () => lettersAndSymbols[Math.floor(Math.random() * lettersAndSymbols.length)];
  const getRandomGlitchColor = () => glitchColors[Math.floor(Math.random() * glitchColors.length)];

  const calculateGrid = (width: number, height: number) => {
    const columns = Math.ceil(width / charWidth);
    const rows = Math.ceil(height / charHeight);
    return { columns, rows };
  };

  const initializeLetters = (columns: number, rows: number) => {
    grid.current = { columns, rows };
    const totalLetters = columns * rows;
    
    letters.current = Array.from({ length: totalLetters }, (_, i) => {
        const char = fullTextStream[i % fullTextStream.length];
        const assignedBaseColor = getRandomGlitchColor();

        return {
            char: char,           
            realChar: char,       
            color: assignedBaseColor, 
            baseColor: assignedBaseColor, 
            isGlitching: false
        };
    });
  };

  const resizeCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const parent = canvas.parentElement;
    if (!parent) return;

    const dpr = Math.max(window.devicePixelRatio || 1, 2); 
    
    const rect = parent.getBoundingClientRect();

    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;

    canvas.style.width = `${rect.width}px`;
    canvas.style.height = `${rect.height}px`;

    if (context.current) {
      context.current.setTransform(dpr, 0, 0, dpr, 0, 0);
      context.current.font = `bold ${fontSize}px "Pretendard", "Consolas", "Menlo", monospace`;
      
      context.current.textRendering = "geometricPrecision"; 
    }

    const { columns, rows } = calculateGrid(rect.width, rect.height);
    initializeLetters(columns, rows);
    drawLetters();
  };

  const drawLetters = () => {
  if (!context.current || letters.current.length === 0) return;
  const ctx = context.current;
  const { width, height } = canvasRef.current!.getBoundingClientRect();

  ctx.clearRect(0, 0, width, height);
  ctx.textBaseline = 'top';
  ctx.font = `${fontSize}px "JetBrains Mono", monospace`;

  letters.current.forEach((letter, index) => {
    const x = Math.floor((index % grid.current.columns) * charWidth);
    const y = Math.floor(Math.floor(index / grid.current.columns) * charHeight);

    if (letter.isGlitching) {
      ctx.globalAlpha = 0.4;
    } else {
      const flickerChance = 0.03; 
      const isFlickering = Math.random() < flickerChance;

      ctx.globalAlpha = isFlickering ? 0.65 : 1.0;
    }

    ctx.fillStyle = letter.color;
    ctx.fillText(letter.char, x, y);
  });
};


  const updateLetters = () => {
    if (!letters.current || letters.current.length === 0) return;
    const updateCount = Math.max(1, Math.floor(letters.current.length * 0.05));

    for (let i = 0; i < updateCount; i++) {
      const index = Math.floor(Math.random() * letters.current.length);
      if (!letters.current[index]) continue;
      const letter = letters.current[index];

      if (!letter.isGlitching) {
        letter.isGlitching = true;
        letter.char = getRandomChar(); 
        letter.color = getRandomGlitchColor(); 
      } else {
        letter.isGlitching = false;
        letter.char = letter.realChar;
        letter.color = letter.baseColor; 
      }
    }
  };

  const animate = () => {
    const now = Date.now();
    if (now - lastGlitchTime.current >= glitchSpeed) {
      updateLetters();
      drawLetters();
      lastGlitchTime.current = now;
    }
    animationRef.current = requestAnimationFrame(animate);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    context.current = canvas.getContext('2d', { alpha: false });
    resizeCanvas(); 
    animate();
    let resizeTimeout: NodeJS.Timeout;

    const handleResize = () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        if (animationRef.current) cancelAnimationFrame(animationRef.current);
        resizeCanvas(); 
        animate();
      }, 100);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
      window.removeEventListener('resize', handleResize);
    };
  }, [glitchSpeed, texts]); 

  return (
    <div className="relative w-full h-full overflow-hidden bg-black">
      <canvas 
        ref={canvasRef} 
        className="block w-full h-full"
        style={{ imageRendering: 'pixelated' }} 
      />
      {outerVignette && (
        <div className="absolute top-0 left-0 w-full h-full pointer-events-none"></div>
      )}
      {centerVignette && (
        <div className="absolute top-0 left-0 w-full h-full pointer-events-none "></div>
      )}
    </div>
  );
};

export default DenseBookGlitch;