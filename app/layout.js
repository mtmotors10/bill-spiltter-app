import './globals.css';
import Shell from './shell';

export const metadata = {
  title: 'Bill Splitter',
  description: 'Divide a bill evenly and account for every cent.',
};

export default function RootLayout({ children }) {
  return <html lang="en"><body><Shell>{children}</Shell></body></html>;
}
