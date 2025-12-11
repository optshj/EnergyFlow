import BookGlitch from './DenseBookGlitch';
import bookData from './bookData.json';

function App() {
  return (
    <div className="w-full h-screen bg-black">
      <BookGlitch 
        texts={bookData} 
      />
    </div>
  );
}

export default App;