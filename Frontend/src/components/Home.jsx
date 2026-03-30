import { useEffect, useState } from 'react';
import api from '../api/axios';
import ProjectCard from '../components/ProjectCard';

export default function Home() {
  const [profile, setProfile] = useState(null);
  const [projects, setProjects] = useState([]);
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });
  const [formStatus, setFormStatus] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [profileRes, projectsRes] = await Promise.all([
          api.get('/profile'),
          api.get('/projects')
        ]);
        setProfile(profileRes.data);
        setProjects(projectsRes.data);
      } catch (error) { console.error("Error fetching data:", error); }
    };
    fetchData();
  }, []);

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    setFormStatus('Sending...');
    try {
      await api.post('/messages', contactForm);
      setFormStatus('Message sent successfully!');
      setContactForm({ name: '', email: '', message: '' });
      setTimeout(() => setFormStatus(''), 3000); 
    } catch (error) { setFormStatus('Failed to send message.'); }
  };

  if (!profile) return <div className="text-center py-20">Loading portfolio...</div>;

  return (
    <div className="space-y-20">
      <section className="flex flex-col md:flex-row items-center gap-10 py-10">
        <div className="flex-1 space-y-6 text-center md:text-left">
          <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight">
            Hi, I'm <span className="text-blue-600">{profile.name}</span>
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 max-w-2xl leading-relaxed">
            {profile.bio}
          </p>
          <div className="flex flex-wrap gap-2 justify-center md:justify-start">
            {profile.skills.map(skill => (
              <span key={skill} className="px-3 py-1 bg-gray-200 dark:bg-gray-700 rounded-full text-sm font-medium">
                {skill}
              </span>
            ))}
          </div>
        </div>
        <div className="w-64 h-64 md:w-80 md:h-80 shrink-0">
          {/* Upload an image file directly via the Admin panel. 
            Ensure the chosen image shows your real face, body, and hair exactly as they are — 
            keeping your true facial features, proportions, and skin tone, with an updo hairstyle.
          */}
          <img 
            src={profile.image?.startsWith('/uploads') 
              ? `http://localhost:5000${profile.image}` 
              : (profile.image || "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=500&h=500&fit=crop")
            } 
            alt="Profile" 
            className="w-full h-full object-cover rounded-full border-4 border-blue-500 shadow-xl"
          />
        </div>
      </section>

      <section>
        <h2 className="text-3xl font-bold mb-8 border-b-2 border-blue-500 inline-block pb-2">My Work</h2>
        {projects.length === 0 ? (
          <p className="text-gray-500">No projects added yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {projects.map(project => (
              <ProjectCard key={project._id} project={project} />
            ))}
          </div>
        )}
      </section>

      <section className="max-w-2xl mx-auto pb-10">
        <h2 className="text-3xl font-bold mb-8 border-b-2 border-blue-500 inline-block pb-2">Get in Touch</h2>
        <div className="bg-white dark:bg-gray-800 p-8 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
          <form onSubmit={handleContactSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Name</label>
              <input required type="text" value={contactForm.name} onChange={e => setContactForm({...contactForm, name: e.target.value})} className="w-full p-2 border rounded dark:bg-gray-900 dark:border-gray-700 outline-none focus:ring-2 focus:ring-blue-500 transition-colors" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Email</label>
              <input required type="email" value={contactForm.email} onChange={e => setContactForm({...contactForm, email: e.target.value})} className="w-full p-2 border rounded dark:bg-gray-900 dark:border-gray-700 outline-none focus:ring-2 focus:ring-blue-500 transition-colors" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Message</label>
              <textarea required rows="4" value={contactForm.message} onChange={e => setContactForm({...contactForm, message: e.target.value})} className="w-full p-2 border rounded dark:bg-gray-900 dark:border-gray-700 outline-none focus:ring-2 focus:ring-blue-500 transition-colors"></textarea>
            </div>
            <button type="submit" className="w-full py-3 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 transition">
              Send Message
            </button>
            {formStatus && (
              <p className={`text-center mt-4 font-medium ${formStatus.includes('success') ? 'text-green-600' : 'text-blue-600'}`}>
                {formStatus}
              </p>
            )}
          </form>
        </div>
      </section>
    </div>
  );
}