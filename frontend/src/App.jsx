
import { useState, useEffect } from "react";
import {
  Clapperboard, LayoutDashboard, Film,
  FileText, Users, CalendarDays,
  ListTodo, Plus, Trash2, Pencil
} from "lucide-react";

const API = "http://localhost:5000/api";

const sections = [
  { name: "Dashboard", key: "dashboard", icon: LayoutDashboard },
  { name: "Film Projects", key: "productions", icon: Film },
  { name: "Scripts", key: "scripts", icon: FileText },
  { name: "Casting", key: "casting", icon: Users },
  { name: "Shoot Schedule", key: "schedules", icon: CalendarDays },
  { name: "Team Tasks", key: "tasks", icon: ListTodo }
];

const fields = {
  productions: ["title", "genre", "status"],
  scripts: ["title", "content", "production_id"],
  casting: ["actor_name", "character_name", "production_id"],
  schedules: ["scene", "shoot_date", "location", "production_id"],
  tasks: ["title", "assigned_to", "production_id"]
};

export default function App() {
  const [page, setPage] = useState("dashboard");
  const [data, setData] = useState({
    productions: [],
    scripts: [],
    casting: [],
    schedules: [],
    tasks: []
  });

  const [form, setForm] = useState({});
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState("");

  async function request(path, options) {
    const response = await fetch(`${API}/${path}`, options);
    const result = await response.json();

    if (!response.ok)
      throw new Error(result.error || "Request failed");

    return result;
  }

  async function loadData() {
    try {
      const keys = Object.keys(fields);

      const results = await Promise.all(
        keys.map(key => request(key))
      );

      setData(Object.fromEntries(
        keys.map((key, i) => [key, results[i]])
      ));

      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function saveRecord(e) {
    e.preventDefault();

    try {
      const body = { ...form };

      if (body.production_id)
        body.production_id = Number(body.production_id);

      await request(
        editId ? `${page}/${editId}` : page,
        {
          method: editId ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body)
        }
      );

      setForm({});
      setShowForm(false);
      setEditId(null);
      loadData();

    } catch (err) {
      setError(err.message);
    }
  }

  async function deleteRecord(id) {
    if (!confirm("Delete this record?")) return;

    try {
      await request(`${page}/${id}`, {
        method: "DELETE"
      });

      loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function toggleTask(item) {
    try {
      await request(`tasks/${item.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          completed: !item.completed
        })
      });

      loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  function editRecord(item) {
    setEditId(item.id);

    setForm(Object.fromEntries(
      fields[page].map(key => [key, item[key] ?? ""])
    ));

    setShowForm(true);
  }

  function changePage(key) {
    setPage(key);
    setShowForm(false);
    setForm({});
    setEditId(null);
    setError("");
  }

  const inputStyle =
    "w-full bg-[#10121a] border border-gray-700 rounded-lg p-3 outline-none focus:border-violet-500";

  return (
    <div className="min-h-screen flex bg-[#0f1117]">

      <aside className="w-64 shrink-0 bg-[#171923] p-6 border-r border-gray-800">

        <div className="flex items-center gap-3 mb-2">
          <Clapperboard className="text-violet-400" size={30} />
          <h1 className="text-2xl font-bold">CineSync</h1>
        </div>

        <p className="text-xs text-gray-500 mb-12">
          FILM PRODUCTION WORKSPACE
        </p>

        {sections.map(({ name, key, icon: Icon }) => (
          <button
            key={key}
            onClick={() => changePage(key)}
            className={`flex items-center gap-3 w-full p-3 mb-2 rounded-lg text-left ${
              page === key
                ? "bg-violet-600 text-white"
                : "text-gray-400 hover:bg-gray-800"
            }`}
          >
            <Icon size={19} />
            {name}
          </button>
        ))}

        <p className="text-xs text-gray-600 mt-16">
          CineSync · Production Management
        </p>
      </aside>

      <main className="flex-1 p-10 min-w-0">

        <p className="text-violet-400 text-sm mb-2">
          CREATIVE WORKSPACE
        </p>

        <h2 className="text-3xl font-bold mb-2">
          {sections.find(s => s.key === page).name}
        </h2>

        <p className="text-gray-400 mb-8">
          Manage every stage of your film production.
        </p>

        {error && (
          <div className="bg-red-950 text-red-300 p-4 rounded-lg mb-5">
            {error}
          </div>
        )}

        {page === "dashboard" ? (
          <>
            <div className="grid grid-cols-2 xl:grid-cols-4 gap-5">

              {sections.slice(1).map(({ name, key, icon: Icon }) => (
                <button
                  key={key}
                  onClick={() => changePage(key)}
                  className="bg-[#191c28] border border-gray-800 rounded-xl p-6 text-left hover:border-violet-500"
                >
                  <Icon className="text-violet-400 mb-4" />
                  <h3 className="text-4xl font-bold">
                    {data[key].length}
                  </h3>
                  <p className="text-gray-400 mt-2">{name}</p>
                </button>
              ))}

            </div>

            <h3 className="text-xl font-bold mt-10 mb-4">
              Active Productions
            </h3>

            {data.productions.length === 0 && (
              <div className="bg-[#191c28] p-8 rounded-xl text-gray-400">
                No productions yet. Create your first film project!
              </div>
            )}

            {data.productions.map(item => (
              <div
                key={item.id}
                className="bg-[#191c28] border border-gray-800 rounded-xl p-6 mb-4 flex justify-between"
              >
                <div>
                  <h3 className="text-xl font-bold">{item.title}</h3>
                  <p className="text-gray-400">{item.genre}</p>
                </div>

                <span className="text-violet-300">
                  {item.status}
                </span>
              </div>
            ))}

            <h3 className="text-xl font-bold mt-8 mb-4">
              Production Tasks
            </h3>

            <p className="text-gray-400">
              {data.tasks.filter(t => t.completed).length}
              {" / "}
              {data.tasks.length} tasks completed
            </p>

          </>
        ) : (
          <>
            <button
              onClick={() => {
                setShowForm(!showForm);
                setEditId(null);
                setForm(page === "productions"
                  ? { status: "Pre-production" }
                  : {});
              }}
              className="bg-violet-600 px-5 py-3 rounded-lg flex items-center gap-2 mb-6 hover:bg-violet-700"
            >
              <Plus size={20} />
              Add New
            </button>

            {showForm && (
              <form
                onSubmit={saveRecord}
                className="bg-[#191c28] p-6 rounded-xl border border-gray-800 mb-6 space-y-4"
              >
                <h3 className="text-xl font-bold">
                  {editId ? "Edit Record" : "New Record"}
                </h3>

                {fields[page].map(field => (
                  <div key={field}>
                    <label className="block text-gray-400 capitalize mb-2">
                      {field.replaceAll("_", " ")}
                    </label>

                    {field === "production_id" ? (
                      <select
                        required
                        className={inputStyle}
                        value={form[field] || ""}
                        onChange={e => setForm({
                          ...form, [field]: e.target.value
                        })}
                      >
                        <option value="">Select film project</option>

                        {data.productions.map(p => (
                          <option key={p.id} value={p.id}>
                            {p.title}
                          </option>
                        ))}
                      </select>

                    ) : field === "content" ? (
                      <textarea
                        rows={6}
                        className={inputStyle}
                        value={form[field] || ""}
                        onChange={e => setForm({
                          ...form, [field]: e.target.value
                        })}
                      />

                    ) : field === "status" ? (
                      <select
                        className={inputStyle}
                        value={form[field] || "Pre-production"}
                        onChange={e => setForm({
                          ...form, [field]: e.target.value
                        })}
                      >
                        <option>Pre-production</option>
                        <option>Production</option>
                        <option>Post-production</option>
                        <option>Completed</option>
                      </select>

                    ) : (
                      <input
                        required
                        type={field === "shoot_date" ? "date" : "text"}
                        className={inputStyle}
                        value={form[field] || ""}
                        onChange={e => setForm({
                          ...form, [field]: e.target.value
                        })}
                      />
                    )}
                  </div>
                ))}

                <button className="bg-violet-600 px-6 py-3 rounded-lg">
                  Save Record
                </button>
              </form>
            )}

            {data[page].length === 0 && (
              <div className="bg-[#191c28] p-10 rounded-xl text-center text-gray-400">
                No records yet. Click Add New to get started.
              </div>
            )}

            {data[page].map(item => (
              <div
                key={item.id}
                className="bg-[#191c28] border border-gray-800 rounded-xl p-6 mb-4"
              >
                <div className="flex justify-between gap-4">
                  <div className="min-w-0">
                    {fields[page].map(field => (
                      <div key={field} className="mb-2 break-words">
                        <span className="text-gray-500 capitalize text-sm">
                          {field.replaceAll("_", " ")}:{" "}
                        </span>

                        <span className="whitespace-pre-wrap">
                          {field === "production_id"
                            ? data.productions.find(
                                p => p.id === item[field]
                              )?.title || "Unassigned"
                            : item[field]}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="flex gap-4 shrink-0">
                    <button onClick={() => editRecord(item)}>
                      <Pencil size={18} className="text-violet-400" />
                    </button>

                    <button onClick={() => deleteRecord(item.id)}>
                      <Trash2 size={18} className="text-red-400" />
                    </button>
                  </div>
                </div>

                {page === "tasks" && (
                  <button
                    onClick={() => toggleTask(item)}
                    className={`mt-4 px-4 py-2 rounded-lg ${
                      item.completed
                        ? "bg-green-900 text-green-300"
                        : "bg-yellow-900 text-yellow-300"
                    }`}
                  >
                    {item.completed ? "Completed" : "Mark as Completed"}
                  </button>
                )}
              </div>
            ))}
          </>
        )}
      </main>
    </div>
  );
}
