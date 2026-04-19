import WeatherWidget from './components/WeatherWidget';

export default function Home() {
  return (
    <main className="min-h-screen flex items-center justify-center" style={{ background: '#18181B' }}>
      <WeatherWidget />
    </main>
  );
}
