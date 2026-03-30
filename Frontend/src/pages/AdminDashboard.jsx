import { useState, useEffect } from 'react';
import api from '../api/axios';
import { Plus, Trash2, Mail } from 'lucide-react';

export default function AdminDashboard() {
  const [projects, setProjects] = useState([]);
  const [messages, setMessages] = useState([]);
  const [profile, setProfile] = useState({ name: '', bio: '', skills: '', image: '' });
  const [formData, setFormData] = useState({ title: '', description: '', techStack: '', githubLink: '', liveLink: '', image: '' });

  // Reusable Tailwind class for all inputs so text is visible in Dark Mode
  const inputClasses = "w-full p-2 border rounded-lg bg-white text-gray-900 dark:bg-gray-900 dark:border-gray-700 dark:text-white outline-none focus:ring-2 focus:ring-blue-500 transition-colors dark:placeholder-gray-400";

  const loadData = async () => {
    try {
      const [projRes, profRes, msgRes] = await Promise.all([
        api.get('/projects'), 
        api.get('/profile'),
        api.get('/messages')
      ]);
      setProjects(projRes.data);
      if(profRes.data) {
        setProfile({ ...profRes.data, skills: profRes.data.skills.join(', ') });
      }
      setMessages(msgRes.data);
    } catch (err) {
      console.error("Error loading dashboard data:", err);
    }
  };

  useEffect(() => { loadData(); }, []);

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    const data = new FormData();
    data.append('name', profile.name);
    data.append('bio', profile.bio);
    data.append('skills', profile.skills);
    
    // Only append the image if the user selected a new file from their computer
    if (profile.image instanceof File) {
      data.append('image', profile.image);
    }

    try {
      // Axios automatically sets the correct multipart headers when passing a FormData object
      await api.put('/profile', data);
      alert('Profile updated successfully!');
      loadData();
    } catch (err) { 
      console.error("Profile update failed:", err); 
      alert("Failed to update profile. Check console.");
    }
  };

  const handleAddProject = async (e) => {
    e.preventDefault();
    const data = new FormData();
    data.append('title', formData.title);
    data.append('description', formData.description);
    data.append('techStack', formData.techStack);
    
    // Only append optional links if they aren't empty
    if (formData.githubLink) data.append('githubLink', formData.githubLink);
    if (formData.liveLink) data.append('liveLink', formData.liveLink);
    
    // Only append the image if it is an actual File object
    if (formData.image instanceof File) {
      data.append('image', formData.image);
    }

    try {
      // Axios automatically sets the correct multipart headers when passing a FormData object
      await api.post('/projects', data);
      
      // Reset form after successful upload
      setFormData({ title: '', description: '', techStack: '', githubLink: '', liveLink: '', image: '' });
      document.getElementById('projectImageInput').value = ''; // Clears the file input visually
      loadData();
      alert('Project created successfully!');
    } catch (err) { 
      console.error("Project upload failed:", err); 
      alert("Failed to create project. Check console.");
    }
  };

  const handleDeleteProject = async (id) => {
    if(!window.confirm('Delete project?')) return;
    try {
      await api.delete(`/projects/${id}`);
      loadData();
    } catch (err) { console.error(err); }
  };

  const handleDeleteMessage = async (id) => {
    if(!window.confirm('Delete this message?')) return;
    try {
      await api.delete(`/messages/${id}`);
      loadData();
    } catch (err) { console.error(err); }
  };

  return (
    <div className="space-y-12 pb-12">
      <h1 className="text-4xl font-bold dark:text-white">CMS Dashboard</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <section className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow border border-gray-200 dark:border-gray-700">
          <h2 className="text-2xl font-bold mb-4 dark:text-white">Update Profile</h2>
          <form onSubmit={handleProfileUpdate} className="space-y-4">
            <input required type="text" placeholder="Name" value={profile.name} onChange={e => setProfile({...profile, name: e.target.value})} className={inputClasses} />
            <textarea required placeholder="Bio" value={profile.bio} onChange={e => setProfile({...profile, bio: e.target.value})} className={inputClasses} rows="3" />
            <input required type="text" placeholder="Skills (comma separated)" value={profile.skills} onChange={e => setProfile({...profile, skills: e.target.value})} className={inputClasses} />
            
            <div>
              <label className="block text-sm font-medium mb-1 dark:text-gray-300">Profile Image</label>
              <input type="file" accept="image/*" onChange={e => setProfile({...profile, image: e.target.files[0]})} className={inputClasses} />
            </div>
            
            <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded font-medium hover:bg-blue-700 transition">Save Profile</button>
          </form>
        </section>

        <section className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow border border-gray-200 dark:border-gray-700 flex flex-col h-full max-h-[450px]">
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-2 dark:text-white"><Mail size={24}/> Inbox Messages</h2>
          <div className="overflow-y-auto flex-1 space-y-4 pr-2">
            {messages.length === 0 ? (
              <p className="text-gray-500 italic">No messages received yet.</p>
            ) : (
              messages.map(msg => (
                <div key={msg._id} className="p-4 border rounded dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50 relative">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h4 className="font-bold dark:text-white">{msg.name}</h4>
                      <a href={`mailto:${msg.email}`} className="text-sm text-blue-500 hover:underline">{msg.email}</a>
                    </div>
                    <button onClick={() => handleDeleteMessage(msg._id)} className="text-red-500 p-1.5 hover:bg-red-100 dark:hover:bg-red-900/20 rounded transition">
                      <Trash2 size={18} />
                    </button>
                  </div>
                  <p className="text-gray-700 dark:text-gray-300 text-sm whitespace-pre-wrap">{msg.message}</p>
                  <p className="text-xs text-gray-400 mt-2">{new Date(msg.createdAt).toLocaleString()}</p>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow border border-gray-200 dark:border-gray-700">
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-2 dark:text-white"><Plus size={24}/> Add Project</h2>
          <form onSubmit={handleAddProject} className="space-y-4">
            <input required type="text" placeholder="Project Title" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className={inputClasses} />
            <textarea required placeholder="Description" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className={inputClasses} rows="3" />
            <input required type="text" placeholder="Tech Stack (comma separated)" value={formData.techStack} onChange={e => setFormData({...formData, techStack: e.target.value})} className={inputClasses} />
            <input type="url" placeholder="GitHub URL (optional)" value={formData.githubLink} onChange={e => setFormData({...formData, githubLink: e.target.value})} className={inputClasses} />
            <input type="url" placeholder="Live URL (optional)" value={formData.liveLink} onChange={e => setFormData({...formData, liveLink: e.target.value})} className={inputClasses} />
            
            <div>
              <label className="block text-sm font-medium mb-1 dark:text-gray-300">Project Screenshot</label>
              <input id="projectImageInput" required type="file" accept="image/*" onChange={e => setFormData({...formData, image: e.target.files[0]})} className={inputClasses} />
            </div>

            <button type="submit" className="w-full px-4 py-2 bg-green-600 text-white rounded font-medium hover:bg-green-700 transition">Create Project</button>
          </form>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow border border-gray-200 dark:border-gray-700 flex flex-col h-full max-h-[450px]">
          <h2 className="text-2xl font-bold mb-4 dark:text-white">Existing Projects</h2>
          <div className="overflow-y-auto flex-1 space-y-4 pr-2">
            {projects.length === 0 ? (
              <p className="text-gray-500 italic">No projects yet.</p>
            ) : (
              projects.map(p => (
                <div key={p._id} className="flex justify-between items-center p-4 border rounded dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50">
                  <div>
                    <h3 className="font-bold dark:text-white">{p.title}</h3>
                    <p className="text-sm text-gray-500 truncate w-48">{p.techStack.join(', ')}</p>
                  </div>
                  <button onClick={() => handleDeleteProject(p._id)} className="text-red-500 p-2 hover:bg-red-100 dark:hover:bg-red-900/20 rounded transition">
                    <Trash2 size={20} />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
}