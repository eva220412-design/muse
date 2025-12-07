import React, { useState, useEffect, useRef } from 'react';
import { InspirationNote } from '../types';
import { NOTE_COLORS } from '../constants';
import { Plus, Image as ImageIcon, X, Edit2, Trash, Check } from 'lucide-react';

const InspirationSection: React.FC = () => {
  const [notes, setNotes] = useState<InspirationNote[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [inputText, setInputText] = useState("");
  const [selectedColor, setSelectedColor] = useState(NOTE_COLORS[0]);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  
  // Typewriter effect state
  const [placeholderText, setPlaceholderText] = useState("");
  const fullPlaceholder = "Capture your next big idea here...";
  
  useEffect(() => {
    let i = 0;
    const interval = setInterval(() => {
      setPlaceholderText(fullPlaceholder.slice(0, i));
      i++;
      if (i > fullPlaceholder.length) i = 0; // Loop or stop
    }, 150);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem('inspiration_notes');
    if (saved) {
      setNotes(JSON.parse(saved));
    }
  }, []);

  const saveNotes = (newNotes: InspirationNote[]) => {
    setNotes(newNotes);
    localStorage.setItem('inspiration_notes', JSON.stringify(newNotes));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const addNote = () => {
    if (!inputText.trim() && !selectedImage) return;

    const newNote: InspirationNote = {
      id: Date.now().toString(),
      content: inputText,
      timestamp: Date.now(),
      tags: [],
      color: selectedColor,
      imageUrl: selectedImage || undefined
    };

    saveNotes([newNote, ...notes]);
    resetForm();
  };

  const deleteNote = (id: string) => {
    saveNotes(notes.filter(n => n.id !== id));
  };

  const updateNote = (id: string, newContent: string) => {
      const updated = notes.map(n => n.id === id ? { ...n, content: newContent } : n);
      saveNotes(updated);
  };

  const resetForm = () => {
    setInputText("");
    setSelectedImage(null);
    setIsAdding(false);
  };

  return (
    <div className="animate-fade-in relative min-h-screen pb-20">
      <div className="flex justify-between items-center mb-8">
        <div>
           <h2 className="text-4xl font-serif font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600">
            Inspiration Lab
          </h2>
          <p className="text-gray-500 mt-2">Where ideas come to bloom.</p>
        </div>
        
        <button 
          onClick={() => setIsAdding(!isAdding)}
          className={`p-3 rounded-full shadow-lg transition-transform hover:scale-105 ${isAdding ? 'bg-gray-200 text-gray-600' : 'bg-black text-white'}`}
        >
            {isAdding ? <X /> : <Plus />}
        </button>
      </div>

      {/* Input Area */}
      <div className={`transition-all duration-500 ease-in-out overflow-hidden ${isAdding ? 'max-h-[500px] opacity-100 mb-8' : 'max-h-0 opacity-0'}`}>
        <div className={`p-6 rounded-2xl shadow-xl border border-gray-100 ${selectedColor} transition-colors duration-300`}>
          <div className="mb-4">
             <textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={placeholderText}
                className="w-full bg-transparent border-none focus:ring-0 text-xl font-medium text-gray-800 placeholder-gray-400/70 resize-none outline-none h-32 typewriter-cursor"
             />
          </div>

          {selectedImage && (
            <div className="relative mb-4 w-fit">
              <img src={selectedImage} alt="Preview" className="h-32 rounded-lg object-cover shadow-sm" />
              <button 
                onClick={() => setSelectedImage(null)}
                className="absolute -top-2 -right-2 bg-white rounded-full p-1 shadow hover:bg-red-50 text-red-500"
              >
                <X size={14} />
              </button>
            </div>
          )}

          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 border-t border-black/5 pt-4">
            <div className="flex items-center space-x-2">
                {NOTE_COLORS.map(color => (
                    <button
                        key={color}
                        onClick={() => setSelectedColor(color)}
                        className={`w-6 h-6 rounded-full border border-black/10 transition-transform ${color} ${selectedColor === color ? 'scale-125 ring-2 ring-black/20' : 'hover:scale-110'}`}
                    />
                ))}
            </div>

            <div className="flex items-center space-x-3">
                <label className="cursor-pointer flex items-center px-3 py-2 bg-white/50 hover:bg-white/80 rounded-lg text-sm font-medium transition-colors text-gray-700">
                    <ImageIcon size={18} className="mr-2" />
                    Add Image
                    <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                </label>
                <button 
                    onClick={addNote}
                    className="px-6 py-2 bg-black text-white rounded-lg font-medium hover:bg-gray-800 transition-colors shadow-md"
                >
                    Capture Idea
                </button>
            </div>
          </div>
        </div>
      </div>

      {/* Masonry Grid of Notes */}
      {notes.length === 0 && !isAdding && (
          <div className="text-center py-20 text-gray-400">
              <p className="text-lg">The canvas is empty.</p>
              <button onClick={() => setIsAdding(true)} className="text-purple-600 hover:underline mt-2">Start creating</button>
          </div>
      )}

      <div className="columns-1 md:columns-2 lg:columns-3 gap-6 space-y-6">
        {notes.map(note => (
            <NoteCard key={note.id} note={note} onDelete={deleteNote} onUpdate={updateNote} />
        ))}
      </div>
    </div>
  );
};

// Helper Sub-component for individual notes
const NoteCard: React.FC<{
    note: InspirationNote; 
    onDelete: (id: string) => void;
    onUpdate: (id: string, content: string) => void;
}> = ({ note, onDelete, onUpdate }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [editContent, setEditContent] = useState(note.content);

    const handleUpdate = () => {
        onUpdate(note.id, editContent);
        setIsEditing(false);
    };

    return (
        <div className={`break-inside-avoid rounded-2xl p-5 ${note.color} shadow-sm hover:shadow-md transition-shadow group relative`}>
            {note.imageUrl && (
                <img src={note.imageUrl} alt="Inspiration" className="w-full h-auto rounded-lg mb-4 object-cover" />
            )}
            
            {isEditing ? (
                <textarea 
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    className="w-full bg-white/50 rounded p-2 text-gray-800 outline-none focus:ring-1 focus:ring-black/10"
                    rows={4}
                />
            ) : (
                <p className="text-gray-800 font-medium whitespace-pre-wrap leading-relaxed">{note.content}</p>
            )}

            <div className="mt-4 flex justify-between items-center text-xs text-gray-500/80 font-medium">
                <span>{new Date(note.timestamp).toLocaleDateString()}</span>
                
                <div className="flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    {isEditing ? (
                        <button onClick={handleUpdate} className="p-1.5 bg-white rounded-full text-green-600 hover:bg-green-50">
                            <Check size={14} />
                        </button>
                    ) : (
                        <button onClick={() => setIsEditing(true)} className="p-1.5 bg-white rounded-full text-blue-600 hover:bg-blue-50">
                            <Edit2 size={14} />
                        </button>
                    )}
                    <button onClick={() => onDelete(note.id)} className="p-1.5 bg-white rounded-full text-red-600 hover:bg-red-50">
                        <Trash size={14} />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default InspirationSection;
