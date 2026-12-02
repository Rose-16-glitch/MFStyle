import { useState } from "react";
import { CheckSquare, Square, Plus, Search, Trash2, Calendar } from "lucide-react";
import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "../components/ui/dialog";
import { Label } from "../components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Textarea } from "../components/ui/textarea";

export function TodoLists() {
  const [searchTerm, setSearchTerm] = useState("");
  const [todos, setTodos] = useState([
    {
      id: 1,
      client: "Maria Santos",
      task: "Prepare gown for final fitting",
      dueDate: "March 15, 2026",
      priority: "high",
      completed: false,
      notes: "Need to adjust hemline",
    },
    {
      id: 2,
      client: "Anna Reyes",
      task: "Order wedding veil",
      dueDate: "March 18, 2026",
      priority: "medium",
      completed: false,
      notes: "Client requested pearl details",
    },
    {
      id: 3,
      client: "Jessica Tan",
      task: "Schedule dress pickup reminder",
      dueDate: "March 20, 2026",
      priority: "low",
      completed: true,
      notes: "Gold evening gown rental",
    },
    {
      id: 4,
      client: "General",
      task: "Update website with new collection",
      dueDate: "March 22, 2026",
      priority: "high",
      completed: false,
      notes: "Spring/Summer 2026 collection",
    },
    {
      id: 5,
      client: "Rachel Lee",
      task: "Follow up on alteration request",
      dueDate: "March 16, 2026",
      priority: "medium",
      completed: false,
      notes: "Cocktail dress - waist adjustment",
    },
  ]);

  const [formData, setFormData] = useState({
    client: "",
    task: "",
    dueDate: "",
    priority: "",
    notes: "",
  });

  const filteredTodos = todos.filter(
    (todo) =>
      todo.client.toLowerCase().includes(searchTerm.toLowerCase()) ||
      todo.task.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newTodo = {
      id: todos.length + 1,
      ...formData,
      completed: false,
    };
    setTodos([...todos, newTodo]);
    setFormData({ client: "", task: "", dueDate: "", priority: "", notes: "" });
  };

  const toggleTodo = (id: number) => {
    setTodos(
      todos.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    );
  };

  const deleteTodo = (id: number) => {
    setTodos(todos.filter((todo) => todo.id !== id));
  };

  const activeTodos = filteredTodos.filter((todo) => !todo.completed);
  const completedTodos = filteredTodos.filter((todo) => todo.completed);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold">To-Do Lists</h2>
          <p className="text-gray-600">Manage tasks and client requirements</p>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button className="bg-pink-500 hover:bg-pink-600 text-white">
              <Plus className="w-4 h-4 mr-2" />
              Add Task
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Task</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="client">Client / Category</Label>
                <Input
                  id="client"
                  placeholder="e.g., Maria Santos or General"
                  value={formData.client}
                  onChange={(e) => setFormData({ ...formData, client: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="task">Task Description</Label>
                <Input
                  id="task"
                  value={formData.task}
                  onChange={(e) => setFormData({ ...formData, task: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="dueDate">Due Date</Label>
                <Input
                  id="dueDate"
                  type="date"
                  value={formData.dueDate}
                  onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="priority">Priority</Label>
                <Select
                  value={formData.priority}
                  onValueChange={(value) => setFormData({ ...formData, priority: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select priority" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Additional details..."
                />
              </div>
              <Button type="submit" className="w-full bg-pink-500 hover:bg-pink-600 text-white">
                Create Task
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
        <Input
          placeholder="Search tasks by client or description..."
          className="pl-10"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Active Tasks */}
      <div>
        <h3 className="text-xl font-bold mb-4">Active Tasks ({activeTodos.length})</h3>
        <div className="space-y-3">
          {activeTodos.map((todo) => (
            <Card key={todo.id} className="p-4">
              <div className="flex items-start gap-4">
                <button
                  onClick={() => toggleTodo(todo.id)}
                  className="mt-1 flex-shrink-0"
                >
                  <Square className="w-5 h-5 text-pink-500 hover:text-pink-600" />
                </button>
                <div className="flex-1 space-y-2">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
                    <div>
                      <h4 className="font-semibold">{todo.task}</h4>
                      <p className="text-sm text-gray-600">Client: {todo.client}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2 py-1 rounded text-xs ${
                          todo.priority === "high"
                            ? "bg-red-100 text-red-700"
                            : todo.priority === "medium"
                            ? "bg-yellow-100 text-yellow-700"
                            : "bg-blue-100 text-blue-700"
                        }`}
                      >
                        {todo.priority} priority
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Calendar className="w-4 h-4" />
                    <span>Due: {todo.dueDate}</span>
                  </div>
                  {todo.notes && (
                    <p className="text-sm text-gray-600 bg-gray-50 p-2 rounded">
                      {todo.notes}
                    </p>
                  )}
                </div>
                <button
                  onClick={() => deleteTodo(todo.id)}
                  className="flex-shrink-0 text-red-500 hover:text-red-600"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Completed Tasks */}
      {completedTodos.length > 0 && (
        <div>
          <h3 className="text-xl font-bold mb-4">Completed Tasks ({completedTodos.length})</h3>
          <div className="space-y-3">
            {completedTodos.map((todo) => (
              <Card key={todo.id} className="p-4 opacity-60">
                <div className="flex items-start gap-4">
                  <button
                    onClick={() => toggleTodo(todo.id)}
                    className="mt-1 flex-shrink-0"
                  >
                    <CheckSquare className="w-5 h-5 text-pink-500 hover:text-pink-600" />
                  </button>
                  <div className="flex-1 space-y-2">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
                      <div>
                        <h4 className="font-semibold line-through">{todo.task}</h4>
                        <p className="text-sm text-gray-600">Client: {todo.client}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Calendar className="w-4 h-4" />
                      <span>Due: {todo.dueDate}</span>
                    </div>
                    {todo.notes && (
                      <p className="text-sm text-gray-600 bg-gray-50 p-2 rounded">
                        {todo.notes}
                      </p>
                    )}
                  </div>
                  <button
                    onClick={() => deleteTodo(todo.id)}
                    className="flex-shrink-0 text-red-500 hover:text-red-600"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}