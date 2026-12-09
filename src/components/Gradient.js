import { LinearGradient } from 'expo-linear-gradient';
import { GRADIENTS, GRADIENT_DIR } from '../theme/colors';

// Bungkus LinearGradient dengan arah baku. variant memilih salah satu GRADIENTS.
export default function Gradient({ variant = 'header', colors, style, children, vertical = false }) {
  const dir = vertical ? { start: { x: 0, y: 0 }, end: { x: 0, y: 1 } } : GRADIENT_DIR;
  return (
    <LinearGradient colors={colors || GRADIENTS[variant]} {...dir} style={style}>
      {children}
    </LinearGradient>
  );
}
