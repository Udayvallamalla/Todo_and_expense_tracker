import { useEffect, useState } from 'react'
import {
  BarChart3,
  Bolt,
  CalendarDays,
  CalendarPlus2,
  CircleDollarSign,
  Download,
  Filter,
  LayoutGrid,
  LogOut,
  MessageCircle,
  Moon,
  Phone,
  Search,
  SendHorizontal,
  SunMedium,
  Target,
  TrendingUp,
  X,
} from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useNavigate } from 'react-router-dom'
import './Dashboard.css'

const expenseSeed = [
  { id: 1, title: 'Groceries', amount: 1850, category: 'Food', date: '2026-03-02' },
  { id: 2, title: 'Power Bill', amount: 2400, category: 'Bills', date: '2026-03-05' },
  { id: 3, title: 'Bus Pass', amount: 1200, category: 'Travel', date: '2026-03-08' },
  { id: 4, title: 'Internet', amount: 899, category: 'Bills', date: '2026-03-10' },
]

const energySeed = [
  { id: 1, month: 'Jan', units: 218, rate: 7.2 },
  { id: 2, month: 'Feb', units: 235, rate: 7.2 },
  { id: 3, month: 'Mar', units: 262, rate: 7.5 },
]

const taskSeed = [
  { id: 1, title: 'Review budget variance', priority: 'High', dueDate: '2026-03-28', status: 'Pending' },
  { id: 2, title: 'Submit energy lab notes', priority: 'Medium', dueDate: '2026-03-29', status: 'Completed' },
  { id: 3, title: 'Pay electricity bill', priority: 'High', dueDate: '2026-03-30', status: 'Pending' },
]

const eventSeed = [
  {
    id: 1,
    title: 'Budget Review Meeting',
    date: '2026-03-28',
    time: '18:30',
    tags: ['budget', 'review'],
    type: 'general',
    color: '#2563eb',
  },
  {
    id: 2,
    title: 'Pay Electricity Bill',
    date: '2026-03-30',
    time: '10:00',
    tags: ['billing', 'energy'],
    type: 'expense',
    color: '#f59e0b',
  },
]

const chatSeed = [
  {
    id: 1,
    name: 'Energy Team',
    status: 'Online',
    messages: [
      { id: 1, sender: 'them', text: 'Can you share this week’s kWh trend?', time: '09:15' },
      { id: 2, sender: 'me', text: 'Sure, I added the updated dashboard chart just now.', time: '09:18' },
    ],
  },
  {
    id: 2,
    name: 'Budget Buddy',
    status: 'Last seen 10m ago',
    messages: [
      { id: 1, sender: 'them', text: 'Food spending is trending high this month.', time: '08:42' },
      { id: 2, sender: 'me', text: 'I will reduce weekend orders and track groceries.', time: '08:47' },
    ],
  },
]

const chartColors = ['#f59e0b', '#2563eb', '#10b981', '#ef4444', '#8b5cf6', '#14b8a6']

function Dashboard() {
  const navigate = useNavigate()
  const userFullName = localStorage.getItem('userFullName') || 'User'
  const userEmail = localStorage.getItem('userEmail') || 'user@example.com'
  const [theme, setTheme] = useState(() => localStorage.getItem('dashboardTheme') || 'light')
  const [toast, setToast] = useState('')
  const [budgetLimit, setBudgetLimit] = useState(10000)
  const [expenses, setExpenses] = useState(expenseSeed)
  const [tasks, setTasks] = useState(taskSeed)
  const [energyEntries, setEnergyEntries] = useState(energySeed)
  const [events, setEvents] = useState(eventSeed)
  const [chats, setChats] = useState(chatSeed)
  const [activeChatId, setActiveChatId] = useState(chatSeed[0].id)
  const [chatMessage, setChatMessage] = useState('')
  const [isChatOpen, setIsChatOpen] = useState(false)
  const [expenseForm, setExpenseForm] = useState({ title: '', amount: '', category: 'Food', date: '2026-03-27' })
  const [taskForm, setTaskForm] = useState({ title: '', priority: 'Medium', dueDate: '2026-03-30', status: 'Pending' })
  const [energyForm, setEnergyForm] = useState({ month: 'Apr', units: '', rate: '7.5' })
  const [isEventModalOpen, setIsEventModalOpen] = useState(false)
  const [tagInput, setTagInput] = useState('')
  const [eventForm, setEventForm] = useState({
    title: '',
    date: '2026-03-27',
    time: '09:00',
    tags: [],
    type: 'general',
    color: '#2563eb',
  })
  const [expenseSearch, setExpenseSearch] = useState('')
  const [taskSearch, setTaskSearch] = useState('')
  const [expenseCategoryFilter, setExpenseCategoryFilter] = useState('All')
  const [taskStatusFilter, setTaskStatusFilter] = useState('All')
  const [taskPriorityFilter, setTaskPriorityFilter] = useState('All')
  const [expenseSort, setExpenseSort] = useState('date-desc')
  const calendarDays = ['2026-03-27', '2026-03-28', '2026-03-29', '2026-03-30', '2026-03-31', '2026-04-01']

  useEffect(() => {
    document.body.dataset.theme = theme
    localStorage.setItem('dashboardTheme', theme)
  }, [theme])

  useEffect(() => {
    if (!toast) {
      return undefined
    }

    const timeoutId = window.setTimeout(() => setToast(''), 2600)
    return () => window.clearTimeout(timeoutId)
  }, [toast])

  const totalExpenses = expenses.reduce((sum, expense) => sum + Number(expense.amount), 0)
  const completedTasks = tasks.filter((task) => task.status === 'Completed').length
  const taskCompletionRate = tasks.length ? Math.round((completedTasks / tasks.length) * 100) : 0
  const latestEnergyUnits = energyEntries.length ? energyEntries[energyEntries.length - 1].units : 0
  const latestEnergyCost = energyEntries.length
    ? Math.round(energyEntries[energyEntries.length - 1].units * energyEntries[energyEntries.length - 1].rate)
    : 0
  const budgetUsage = budgetLimit ? Math.min(Math.round((totalExpenses / budgetLimit) * 100), 999) : 0

  const expenseCategoryData = Object.values(expenses.reduce((accumulator, expense) => {
    if (!accumulator[expense.category]) {
      accumulator[expense.category] = { name: expense.category, value: 0 }
    }

    accumulator[expense.category].value += Number(expense.amount)
    return accumulator
  }, {}))

  const monthlyExpenseData = [
    { month: 'Jan', amount: 7200 },
    { month: 'Feb', amount: 8450 },
    { month: 'Mar', amount: totalExpenses },
  ]

  const energyTrendData = energyEntries.map((entry) => ({
    month: entry.month,
    units: entry.units,
    cost: Math.round(entry.units * entry.rate),
  }))

  const expenseSearchText = expenseSearch.trim().toLowerCase()
  let visibleExpenses = expenses.filter((expense) => {
    const matchesSearch =
      expense.title.toLowerCase().includes(expenseSearchText) ||
      expense.category.toLowerCase().includes(expenseSearchText)
    const matchesCategory = expenseCategoryFilter === 'All' || expense.category === expenseCategoryFilter
    return matchesSearch && matchesCategory
  })

  if (expenseSort === 'amount-desc') {
    visibleExpenses = [...visibleExpenses].sort((a, b) => b.amount - a.amount)
  } else if (expenseSort === 'amount-asc') {
    visibleExpenses = [...visibleExpenses].sort((a, b) => a.amount - b.amount)
  } else if (expenseSort === 'date-asc') {
    visibleExpenses = [...visibleExpenses].sort((a, b) => a.date.localeCompare(b.date))
  } else {
    visibleExpenses = [...visibleExpenses].sort((a, b) => b.date.localeCompare(a.date))
  }

  const taskSearchText = taskSearch.trim().toLowerCase()
  const visibleTasks = tasks.filter((task) => {
    const matchesSearch = task.title.toLowerCase().includes(taskSearchText)
    const matchesStatus = taskStatusFilter === 'All' || task.status === taskStatusFilter
    const matchesPriority = taskPriorityFilter === 'All' || task.priority === taskPriorityFilter
    return matchesSearch && matchesStatus && matchesPriority
  })

  const highestCategory = expenseCategoryData.length
    ? [...expenseCategoryData].sort((a, b) => b.value - a.value)[0]
    : null

  const previousMonthExpenses = monthlyExpenseData[monthlyExpenseData.length - 2]?.amount || 0
  const expenseDelta = previousMonthExpenses
    ? Math.round(((totalExpenses - previousMonthExpenses) / previousMonthExpenses) * 100)
    : 0
  const previousEnergyUnits = energyEntries.length > 1 ? energyEntries[energyEntries.length - 2].units : 0
  const energyDelta = previousEnergyUnits
    ? Math.round(((latestEnergyUnits - previousEnergyUnits) / previousEnergyUnits) * 100)
    : 0

  const insights = [
    expenseDelta > 0 ? `You spent ${expenseDelta}% more than last month.` : `You spent ${Math.abs(expenseDelta)}% less than last month.`,
    energyDelta > 0 ? `Electricity usage increased by ${energyDelta}% this month.` : `Electricity usage dropped by ${Math.abs(energyDelta)}% this month.`,
    highestCategory ? `${highestCategory.name} is your highest spending category right now.` : 'Start adding expenses to unlock category insights.',
  ]

  const sortedEvents = [...events].sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`))
  const activeChat = chats.find((chat) => chat.id === activeChatId) || chats[0]

  function openEventModal(selectedDate = '2026-03-27') {
    setEventForm((currentForm) => ({
      ...currentForm,
      date: selectedDate,
    }))
    setTagInput('')
    setIsEventModalOpen(true)
  }

  function closeEventModal() {
    setIsEventModalOpen(false)
    setTagInput('')
  }

  function handleLogout() {
    localStorage.removeItem('isAuthenticated')
    localStorage.removeItem('userEmail')
    localStorage.removeItem('userFullName')
    navigate('/login')
  }

  function handleExpenseSubmit(event) {
    event.preventDefault()

    if (!expenseForm.title.trim() || !expenseForm.amount || !expenseForm.date) {
      setToast('Please fill all expense fields.')
      return
    }

    const nextExpense = {
      id: Date.now(),
      title: expenseForm.title.trim(),
      amount: Number(expenseForm.amount),
      category: expenseForm.category,
      date: expenseForm.date,
    }

    const nextExpenses = [nextExpense, ...expenses]
    setExpenses(nextExpenses)
    setExpenseForm({ title: '', amount: '', category: 'Food', date: expenseForm.date })

    const nextTotal = nextExpenses.reduce((sum, expense) => sum + Number(expense.amount), 0)
    setToast(nextTotal >= budgetLimit * 0.8 ? 'Budget alert: you crossed 80% of your monthly limit.' : 'Expense added successfully.')
  }

  function handleTaskSubmit(event) {
    event.preventDefault()

    if (!taskForm.title.trim() || !taskForm.dueDate) {
      setToast('Please complete the task details.')
      return
    }

    setTasks((currentTasks) => [
      { id: Date.now(), title: taskForm.title.trim(), priority: taskForm.priority, dueDate: taskForm.dueDate, status: taskForm.status },
      ...currentTasks,
    ])
    setTaskForm({ title: '', priority: 'Medium', dueDate: taskForm.dueDate, status: 'Pending' })
    setToast('Task added. Keep the momentum going.')
  }

  function handleEnergySubmit(event) {
    event.preventDefault()

    if (!energyForm.month || !energyForm.units || !energyForm.rate) {
      setToast('Please enter complete energy usage data.')
      return
    }

    setEnergyEntries((currentEntries) => [
      ...currentEntries,
      { id: Date.now(), month: energyForm.month, units: Number(energyForm.units), rate: Number(energyForm.rate) },
    ])
    setEnergyForm({ month: 'May', units: '', rate: energyForm.rate })
    setToast('Energy usage saved successfully.')
  }

  function toggleTaskStatus(taskId) {
    setTasks((currentTasks) =>
      currentTasks.map((task) =>
        task.id === taskId
          ? { ...task, status: task.status === 'Completed' ? 'Pending' : 'Completed' }
          : task
      )
    )
  }

  function exportExpenses() {
    const csvRows = [
      ['Title', 'Amount', 'Category', 'Date'].join(','),
      ...expenses.map((expense) => [expense.title, expense.amount, expense.category, expense.date].join(',')),
    ]

    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'expenses.csv'
    link.click()
    URL.revokeObjectURL(url)
    setToast('Expenses exported as CSV.')
  }

  function addTag() {
    const normalizedTag = tagInput.trim().toLowerCase()

    if (!normalizedTag || eventForm.tags.includes(normalizedTag)) {
      setTagInput('')
      return
    }

    setEventForm((currentForm) => ({
      ...currentForm,
      tags: [...currentForm.tags, normalizedTag],
    }))
    setTagInput('')
  }

  function removeTag(tagToRemove) {
    setEventForm((currentForm) => ({
      ...currentForm,
      tags: currentForm.tags.filter((tag) => tag !== tagToRemove),
    }))
  }

  function handleEventSubmit(event) {
    event.preventDefault()

    if (!eventForm.title.trim() || !eventForm.date || !eventForm.time) {
      setToast('Please complete the event details.')
      return
    }

    setEvents((currentEvents) => [
      {
        id: Date.now(),
        title: eventForm.title.trim(),
        date: eventForm.date,
        time: eventForm.time,
        tags: eventForm.tags,
        type: eventForm.type,
        color: eventForm.color,
      },
      ...currentEvents,
    ])

    setEventForm({
      title: '',
      date: eventForm.date,
      time: '09:00',
      tags: [],
      type: 'general',
      color: '#2563eb',
    })
    setTagInput('')
    setIsEventModalOpen(false)
    setToast('Event added to your planner.')
  }

  function handleSendChatMessage(event) {
    event.preventDefault()

    if (!chatMessage.trim()) {
      return
    }

    setChats((currentChats) =>
      currentChats.map((chat) =>
        chat.id === activeChatId
          ? {
              ...chat,
              messages: [
                ...chat.messages,
                {
                  id: Date.now(),
                  sender: 'me',
                  text: chatMessage.trim(),
                  time: new Date().toLocaleTimeString('en-US', {
                    hour: '2-digit',
                    minute: '2-digit',
                    hour12: false,
                  }),
                },
              ],
            }
          : chat
      )
    )
    setChatMessage('')
  }

  return (
    <div className={`dashboard-page ${theme === 'dark' ? 'dark' : ''}`}>
      {toast ? <div className="dashboard-toast">{toast}</div> : null}
      <div className="dashboard-shell">
        <header className="dashboard-header">
          <div>
            <p className="dashboard-tag">Smart Energy & Expense Tracker</p>
            <h1>Welcome back, {userFullName}</h1>
            <p className="dashboard-subtitle">
              {userEmail} | Budget usage {budgetUsage}% | Latest bill estimate Rs. {latestEnergyCost}
            </p>
          </div>

          <div className="dashboard-actions">
            <button type="button" className="dashboard-action secondary" onClick={() => setTheme((currentTheme) => (currentTheme === 'dark' ? 'light' : 'dark'))}>
              {theme === 'dark' ? <SunMedium size={18} /> : <Moon size={18} />}
              {theme === 'dark' ? 'Light mode' : 'Dark mode'}
            </button>
            <button type="button" className="dashboard-action secondary" onClick={exportExpenses}>
              <Download size={18} />
              Export CSV
            </button>
            <button type="button" className="dashboard-action secondary" onClick={() => openEventModal()}>
              <CalendarPlus2 size={18} />
              Add Event
            </button>
            <button type="button" className="dashboard-action" onClick={handleLogout}>
              <LogOut size={18} />
              Logout
            </button>
          </div>
        </header>

        <section className="dashboard-stats">
          <article className="stat-card">
            <span>Total Expenses</span>
            <strong>Rs. {totalExpenses.toLocaleString()}</strong>
            <small>{budgetUsage}% of monthly budget used</small>
          </article>
          <article className="stat-card">
            <span>Tasks Completed</span>
            <strong>{completedTasks}/{tasks.length}</strong>
            <small>{taskCompletionRate}% task completion rate</small>
          </article>
          <article className="stat-card">
            <span>Electricity Consumption</span>
            <strong>{latestEnergyUnits} kWh</strong>
            <small>Estimated cost Rs. {latestEnergyCost}</small>
          </article>
          <article className="stat-card">
            <span>Budget Status</span>
            <strong>{budgetUsage < 100 ? 'On Track' : 'Exceeded'}</strong>
            <small>Alert triggers at 80% of limit</small>
          </article>
        </section>

        <section className="insights-grid">
          {insights.map((insight) => (
            <article key={insight} className="insight-card">
              <TrendingUp size={18} />
              <span>{insight}</span>
            </article>
          ))}
        </section>

        <section className="chart-grid">
          <article className="dashboard-card">
            <div className="section-head">
              <div>
                <p className="section-tag"><CircleDollarSign size={16} /> Expense Breakdown</p>
                <h2>Where your money is going</h2>
              </div>
            </div>
            <div className="chart-box">
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie data={expenseCategoryData} dataKey="value" nameKey="name" innerRadius={65} outerRadius={95}>
                    {expenseCategoryData.map((entry, index) => (
                      <Cell key={entry.name} fill={chartColors[index % chartColors.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </article>

          <article className="dashboard-card">
            <div className="section-head">
              <div>
                <p className="section-tag"><BarChart3 size={16} /> Monthly Expenses</p>
                <h2>Trend across months</h2>
              </div>
            </div>
            <div className="chart-box">
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={monthlyExpenseData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="amount" fill="#2563eb" radius={[10, 10, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </article>

          <article className="dashboard-card">
            <div className="section-head">
              <div>
                <p className="section-tag energy"><Bolt size={16} /> Energy Usage</p>
                <h2>kWh and cost movement</h2>
              </div>
            </div>
            <div className="chart-box">
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={energyTrendData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="units" stroke="#f59e0b" strokeWidth={3} />
                  <Line type="monotone" dataKey="cost" stroke="#10b981" strokeWidth={3} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </article>

          <article className="dashboard-card">
            <div className="section-head">
              <div>
                <p className="section-tag"><Target size={16} /> Budget Control</p>
                <h2>Set your monthly limit</h2>
              </div>
            </div>
            <div className="budget-box">
              <label htmlFor="budgetLimit">Monthly Budget</label>
              <input id="budgetLimit" type="number" min="1000" step="100" value={budgetLimit} onChange={(event) => setBudgetLimit(Number(event.target.value))} />
              <div className="budget-progress">
                <div className="budget-progress-fill" style={{ width: `${Math.min(budgetUsage, 100)}%` }} />
              </div>
              <p>{budgetUsage}% used this month. Alerts appear after 80%.</p>
            </div>
          </article>
        </section>

        <section className="workspace-grid">
          <article className="dashboard-card">
            <div className="section-head section-space-between">
              <div>
                <p className="section-tag"><CircleDollarSign size={16} /> Expense Management</p>
                <h2>Add, search, and analyze expenses</h2>
              </div>
              <div className="section-tools">
                <div className="tool-input">
                  <Search size={16} />
                  <input type="text" placeholder="Search expenses" value={expenseSearch} onChange={(event) => setExpenseSearch(event.target.value)} />
                </div>
                <div className="tool-input select">
                  <Filter size={16} />
                  <select value={expenseCategoryFilter} onChange={(event) => setExpenseCategoryFilter(event.target.value)}>
                    <option>All</option><option>Food</option><option>Bills</option><option>Travel</option><option>Shopping</option><option>Health</option>
                  </select>
                </div>
                <div className="tool-input select">
                  <LayoutGrid size={16} />
                  <select value={expenseSort} onChange={(event) => setExpenseSort(event.target.value)}>
                    <option value="date-desc">Newest</option><option value="date-asc">Oldest</option><option value="amount-desc">Amount High-Low</option><option value="amount-asc">Amount Low-High</option>
                  </select>
                </div>
              </div>
            </div>

            <form className="dashboard-form multi-grid" onSubmit={handleExpenseSubmit}>
              <input type="text" placeholder="Expense title" value={expenseForm.title} onChange={(event) => setExpenseForm((current) => ({ ...current, title: event.target.value }))} />
              <input type="number" min="0" step="0.01" placeholder="Amount" value={expenseForm.amount} onChange={(event) => setExpenseForm((current) => ({ ...current, amount: event.target.value }))} />
              <select value={expenseForm.category} onChange={(event) => setExpenseForm((current) => ({ ...current, category: event.target.value }))}>
                <option>Food</option><option>Bills</option><option>Travel</option><option>Shopping</option><option>Health</option>
              </select>
              <input type="date" value={expenseForm.date} onChange={(event) => setExpenseForm((current) => ({ ...current, date: event.target.value }))} />
              <button type="submit">Add Expense</button>
            </form>

            <div className="expense-list">
              {visibleExpenses.map((expense) => (
                <div key={expense.id} className="expense-item">
                  <div>
                    <span>{expense.title}</span>
                    <small>{expense.category} | {expense.date}</small>
                  </div>
                  <strong>Rs. {expense.amount.toLocaleString()}</strong>
                </div>
              ))}
            </div>
          </article>

          <article className="dashboard-card">
            <div className="section-head section-space-between">
              <div>
                <p className="section-tag"><Target size={16} /> Task System</p>
                <h2>Priorities, due dates, and progress</h2>
              </div>
              <div className="section-tools">
                <div className="tool-input">
                  <Search size={16} />
                  <input type="text" placeholder="Search tasks" value={taskSearch} onChange={(event) => setTaskSearch(event.target.value)} />
                </div>
                <div className="tool-input select">
                  <Filter size={16} />
                  <select value={taskStatusFilter} onChange={(event) => setTaskStatusFilter(event.target.value)}>
                    <option>All</option><option>Pending</option><option>Completed</option>
                  </select>
                </div>
                <div className="tool-input select">
                  <LayoutGrid size={16} />
                  <select value={taskPriorityFilter} onChange={(event) => setTaskPriorityFilter(event.target.value)}>
                    <option>All</option><option>High</option><option>Medium</option><option>Low</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="progress-strip">
              <div className="budget-progress">
                <div className="budget-progress-fill success" style={{ width: `${taskCompletionRate}%` }} />
              </div>
              <p>{taskCompletionRate}% of tasks completed</p>
            </div>

            <form className="dashboard-form multi-grid" onSubmit={handleTaskSubmit}>
              <input type="text" placeholder="Task title" value={taskForm.title} onChange={(event) => setTaskForm((current) => ({ ...current, title: event.target.value }))} />
              <select value={taskForm.priority} onChange={(event) => setTaskForm((current) => ({ ...current, priority: event.target.value }))}>
                <option>High</option><option>Medium</option><option>Low</option>
              </select>
              <input type="date" value={taskForm.dueDate} onChange={(event) => setTaskForm((current) => ({ ...current, dueDate: event.target.value }))} />
              <select value={taskForm.status} onChange={(event) => setTaskForm((current) => ({ ...current, status: event.target.value }))}>
                <option>Pending</option><option>Completed</option>
              </select>
              <button type="submit">Add Task</button>
            </form>

            <div className="todo-list">
              {visibleTasks.map((task) => (
                <label key={task.id} className={`todo-item ${task.status === 'Completed' ? 'completed' : ''}`}>
                  <input type="checkbox" checked={task.status === 'Completed'} onChange={() => toggleTaskStatus(task.id)} />
                  <div className="task-copy">
                    <span>{task.title}</span>
                    <small>{task.priority} priority | due {task.dueDate} | {task.status}</small>
                  </div>
                </label>
              ))}
            </div>
          </article>

          <article className="dashboard-card full-span">
            <div className="section-head">
              <div>
                <p className="section-tag energy"><Bolt size={16} /> Energy Tracking</p>
                <h2>Track electricity usage with engineering context</h2>
              </div>
            </div>

            <form className="dashboard-form energy-grid" onSubmit={handleEnergySubmit}>
              <select value={energyForm.month} onChange={(event) => setEnergyForm((current) => ({ ...current, month: event.target.value }))}>
                <option>Apr</option><option>May</option><option>Jun</option><option>Jul</option>
              </select>
              <input type="number" min="0" step="0.1" placeholder="Units (kWh)" value={energyForm.units} onChange={(event) => setEnergyForm((current) => ({ ...current, units: event.target.value }))} />
              <input type="number" min="0" step="0.1" placeholder="Unit rate" value={energyForm.rate} onChange={(event) => setEnergyForm((current) => ({ ...current, rate: event.target.value }))} />
              <button type="submit">Save Usage</button>
            </form>

            <div className="energy-table">
              {energyEntries.map((entry) => (
                <div key={entry.id} className="energy-row">
                  <span>{entry.month}</span>
                  <span>{entry.units} kWh</span>
                  <strong>Rs. {Math.round(entry.units * entry.rate)}</strong>
                </div>
              ))}
            </div>
          </article>

          <article className="dashboard-card full-span">
            <div className="section-head section-space-between">
              <div>
                <p className="section-tag"><CalendarDays size={16} /> Event Planner</p>
                <h2>Schedule tasks, expenses, and general reminders</h2>
              </div>
              <button type="button" className="dashboard-action secondary" onClick={() => openEventModal()}>
                <CalendarPlus2 size={18} />
                Add Event
              </button>
            </div>

            <div className="calendar-strip">
              {calendarDays.map((day) => {
                const dayEvents = events.filter((entry) => entry.date === day)
                return (
                  <button key={day} type="button" className="calendar-day-card" onClick={() => openEventModal(day)}>
                    <span>{new Date(day).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                    <strong>{dayEvents.length} event{dayEvents.length === 1 ? '' : 's'}</strong>
                    <small>Click to add</small>
                  </button>
                )
              })}
            </div>

            <div className="event-table">
              <div className="event-table-head">
                <span>Event</span>
                <span>Date</span>
                <span>Time</span>
                <span>Tags</span>
                <span>Type</span>
              </div>
              {sortedEvents.map((plannerEvent) => (
                <div key={plannerEvent.id} className="event-table-row">
                  <span className="event-title-cell">
                    <i style={{ backgroundColor: plannerEvent.color }} />
                    {plannerEvent.title}
                  </span>
                  <span>{plannerEvent.date}</span>
                  <span>{plannerEvent.time}</span>
                  <span className="event-tag-cell">
                    {plannerEvent.tags.length ? plannerEvent.tags.join(', ') : 'No tags'}
                  </span>
                  <span className={`event-type-pill ${plannerEvent.type}`}>{plannerEvent.type}</span>
                </div>
              ))}
            </div>
          </article>

        </section>
      </div>

      <button type="button" className="chat-fab" onClick={() => setIsChatOpen(true)}>
        <MessageCircle size={20} />
        Chat
      </button>

      {isChatOpen ? (
        <div className="chat-overlay" onClick={() => setIsChatOpen(false)}>
          <div className="chat-drawer" onClick={(event) => event.stopPropagation()}>
            <div className="chat-drawer-head">
              <div>
                <p className="section-tag"><MessageCircle size={16} /> Team Chat</p>
                <h2>WhatsApp-style quick communication</h2>
              </div>
              <button type="button" className="event-close-button" onClick={() => setIsChatOpen(false)}>
                <X size={18} />
              </button>
            </div>

            <div className="chat-layout">
              <aside className="chat-sidebar">
                {chats.map((chat) => {
                  const latestMessage = chat.messages[chat.messages.length - 1]
                  return (
                    <button
                      key={chat.id}
                      type="button"
                      className={`chat-contact ${chat.id === activeChatId ? 'active' : ''}`}
                      onClick={() => setActiveChatId(chat.id)}
                    >
                      <div className="chat-avatar">{chat.name.charAt(0)}</div>
                      <div className="chat-contact-copy">
                        <strong>{chat.name}</strong>
                        <small>{latestMessage?.text}</small>
                      </div>
                    </button>
                  )
                })}
              </aside>

              <div className="chat-panel">
                <header className="chat-panel-head">
                  <div className="chat-panel-user">
                    <div className="chat-avatar large">{activeChat.name.charAt(0)}</div>
                    <div>
                      <strong>{activeChat.name}</strong>
                      <small>{activeChat.status}</small>
                    </div>
                  </div>
                  <button type="button" className="chat-icon-button">
                    <Phone size={16} />
                  </button>
                </header>

                <div className="chat-messages">
                  {activeChat.messages.map((message) => (
                    <div
                      key={message.id}
                      className={`chat-bubble ${message.sender === 'me' ? 'mine' : 'theirs'}`}
                    >
                      <p>{message.text}</p>
                      <span>{message.time}</span>
                    </div>
                  ))}
                </div>

                <form className="chat-composer" onSubmit={handleSendChatMessage}>
                  <input
                    type="text"
                    placeholder="Type a message"
                    value={chatMessage}
                    onChange={(event) => setChatMessage(event.target.value)}
                  />
                  <button type="submit" className="dashboard-action">
                    <SendHorizontal size={16} />
                    Send
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {isEventModalOpen ? (
        <div className="event-modal-backdrop" onClick={closeEventModal}>
          <div className="event-modal" onClick={(event) => event.stopPropagation()}>
            <div className="event-modal-head">
              <div>
                <p className="section-tag"><CalendarPlus2 size={16} /> Add Event</p>
                <h2>Create a new calendar item</h2>
              </div>
              <button type="button" className="event-close-button" onClick={closeEventModal}>
                <X size={18} />
              </button>
            </div>

            <form className="event-form" onSubmit={handleEventSubmit}>
              <label htmlFor="eventTitle">Title</label>
              <input
                id="eventTitle"
                type="text"
                placeholder="Enter event title"
                value={eventForm.title}
                onChange={(event) =>
                  setEventForm((currentForm) => ({ ...currentForm, title: event.target.value }))
                }
              />

              <div className="event-form-grid">
                <div>
                  <label htmlFor="eventDate">Date</label>
                  <input
                    id="eventDate"
                    type="date"
                    value={eventForm.date}
                    onChange={(event) =>
                      setEventForm((currentForm) => ({ ...currentForm, date: event.target.value }))
                    }
                  />
                </div>
                <div>
                  <label htmlFor="eventTime">Time</label>
                  <input
                    id="eventTime"
                    type="time"
                    value={eventForm.time}
                    onChange={(event) =>
                      setEventForm((currentForm) => ({ ...currentForm, time: event.target.value }))
                    }
                  />
                </div>
              </div>

              <div className="event-form-grid">
                <div>
                  <label htmlFor="eventType">Type</label>
                  <select
                    id="eventType"
                    value={eventForm.type}
                    onChange={(event) =>
                      setEventForm((currentForm) => ({ ...currentForm, type: event.target.value }))
                    }
                  >
                    <option value="task">task</option>
                    <option value="expense">expense</option>
                    <option value="general">general</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="eventColor">Color</label>
                  <input
                    id="eventColor"
                    type="color"
                    value={eventForm.color}
                    onChange={(event) =>
                      setEventForm((currentForm) => ({ ...currentForm, color: event.target.value }))
                    }
                  />
                </div>
              </div>

              <label htmlFor="eventTags">Tags</label>
              <div className="event-tag-builder">
                <input
                  id="eventTags"
                  type="text"
                  placeholder="Add tag and press button"
                  value={tagInput}
                  onChange={(event) => setTagInput(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') {
                      event.preventDefault()
                      addTag()
                    }
                  }}
                />
                <button type="button" onClick={addTag}>
                  Add Tag
                </button>
              </div>

              <div className="event-tag-list">
                {eventForm.tags.map((tag) => (
                  <button key={tag} type="button" className="event-tag-pill" onClick={() => removeTag(tag)}>
                    {tag}
                    <X size={14} />
                  </button>
                ))}
              </div>

              <div className="event-modal-actions">
                <button type="button" className="dashboard-action secondary" onClick={closeEventModal}>
                  Cancel
                </button>
                <button type="submit" className="dashboard-action">
                  Save Event
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  )
}

export default Dashboard
