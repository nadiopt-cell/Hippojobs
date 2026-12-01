import React, { useState } from "react";
import {
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  Plus,
  Trash2,
  Download,
  AlertCircle,
  Building,
  MapPin,
  Folder,
  ChevronRight,
} from "lucide-react";
import { JobTrackerItem } from "../types";
import { generateIcsCalendar, getGoogleCalendarUrl } from "../utils/exportUtils";
import { getFormattedDate } from "../utils/fileNaming";
import { sanitizeVacancyUrl, getSourceLabel } from "../utils/urlUtils";

interface DeadlinesTabProps {
  items: JobTrackerItem[];
  setItems: React.Dispatch<React.SetStateAction<JobTrackerItem[]>>;
  onOpenPackage: (packageId: string) => void;
}

export const DeadlinesTab: React.FC<DeadlinesTabProps> = ({
  items,
  setItems,
  onOpenPackage,
}) => {
  const currentDate = getFormattedDate();
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [showAddModal, setShowAddModal] = useState(false);

  // Form states
  const [newTitle, setNewTitle] = useState("");
  const [newCompany, setNewCompany] = useState("");
  const [newLocation, setNewLocation] = useState("Remote");
  const [newDeadline, setNewDeadline] = useState(currentDate);
  const [newUrl, setNewUrl] = useState("");
  const [newNotes, setNewNotes] = useState("");

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newCompany) return;

    const newItem: JobTrackerItem = {
      id: `track-${Date.now()}`,
      title: newTitle,
      company: newCompany,
      location: newLocation,
      url: newUrl,
      deadline: newDeadline,
      status: "to_apply",
      dateAdded: currentDate,
      notes: newNotes,
    };

    setItems([newItem, ...items]);
    setShowAddModal(false);
    setNewTitle("");
    setNewCompany("");
    setNewUrl("");
    setNewNotes("");
  };

  const handleUpdateStatus = (id: string, status: JobTrackerItem["status"]) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status } : item))
    );
  };

  const handleDeleteItem = (id: string) => {
    if (confirm("Удалить вакансию из трекера?")) {
      setItems((prev) => prev.filter((item) => item.id !== id));
    }
  };

  const getDaysRemaining = (deadlineStr: string): { days: number; text: string; isUrgent: boolean } => {
    const target = new Date(deadlineStr);
    const now = new Date();
    if (!deadlineStr || isNaN(target.getTime())) {
      return { days: 0, text: "срок не указан", isUrgent: false };
    }
    const diffTime = target.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      return { days: diffDays, text: `Истёк (${Math.abs(diffDays)} дн. назад)`, isUrgent: true };
    } else if (diffDays === 0) {
      return { days: 0, text: "Сегодня дедлайн!", isUrgent: true };
    } else if (diffDays <= 3) {
      return { days: diffDays, text: `Осталось ${diffDays} дн. (срочно)`, isUrgent: true };
    } else {
      return { days: diffDays, text: `Осталось ${diffDays} дн.`, isUrgent: false };
    }
  };

  const filteredItems = items.filter((item) => {
    if (filterStatus === "all") return true;
    return item.status === filterStatus;
  });

  const stats = {
    total: items.length,
    toApply: items.filter((i) => i.status === "to_apply").length,
    applied: items.filter((i) => i.status === "applied").length,
    interviewing: items.filter((i) => i.status === "interviewing").length,
  };

  return (
    <div className="space-y-6">
      {/* Top summary & Add button */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-blue-600" />
              <span>Трекер вакансий и напоминания о дедлайнах</span>
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Управляйте процессом подачи заявок и экспортируйте напоминания в Google Calendar или файл iCal (.ics).
            </p>
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white hover:bg-blue-700 text-xs font-semibold shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Добавить вакансию вручную</span>
          </button>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4 pt-4 border-t border-slate-100">
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
            <div className="text-xs text-slate-500 font-medium">Всего в трекере</div>
            <div className="text-lg font-bold text-slate-900 mt-0.5">{stats.total}</div>
          </div>
          <div className="p-3 bg-amber-50 rounded-xl border border-amber-100">
            <div className="text-xs text-amber-700 font-medium">К подаче (To Apply)</div>
            <div className="text-lg font-bold text-amber-900 mt-0.5">{stats.toApply}</div>
          </div>
          <div className="p-3 bg-blue-50 rounded-xl border border-blue-100">
            <div className="text-xs text-blue-700 font-medium">Подано (Applied)</div>
            <div className="text-lg font-bold text-blue-900 mt-0.5">{stats.applied}</div>
          </div>
          <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-100">
            <div className="text-xs text-emerald-700 font-medium">Собеседования</div>
            <div className="text-lg font-bold text-emerald-900 mt-0.5">{stats.interviewing}</div>
          </div>
        </div>
      </div>

      {/* Filter status tabs */}
      <div className="flex items-center justify-between gap-3 overflow-x-auto pb-1">
        <div className="flex space-x-1.5">
          {[
            { id: "all", label: "Все" },
            { id: "to_apply", label: "К подаче" },
            { id: "applied", label: "Подано" },
            { id: "interviewing", label: "Собеседование" },
            { id: "offer", label: "Оффер" },
            { id: "rejected", label: "Отказ" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterStatus(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                filterStatus === tab.id
                  ? "bg-slate-900 text-white"
                  : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tracker List */}
      <div className="space-y-3">
        {filteredItems.map((item) => {
          const rem = getDaysRemaining(item.deadline);

          return (
            <div
              key={item.id}
              className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs hover:border-slate-300 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              {/* Left Column: Job & Company */}
              <div className="space-y-1.5 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className="text-sm font-bold text-slate-900">{item.title}</h4>
                  <span className="text-xs font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                    {item.company}
                  </span>
                  {item.packageId && (
                    <button
                      onClick={() => onOpenPackage(item.packageId!)}
                      className="inline-flex items-center gap-1 text-[11px] text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded hover:bg-blue-100"
                    >
                      <Folder className="w-3 h-3" />
                      <span>Пакет документов docs/</span>
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-3 text-xs text-slate-500 flex-wrap">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    {item.location}
                  </span>
                  <span>•</span>
                  <span
                    className={`font-semibold flex items-center gap-1 ${
                      rem.isUrgent ? "text-amber-700" : "text-slate-700"
                    }`}
                  >
                    <Clock className="w-3.5 h-3.5" />
                    Дедлайн: {item.deadline || "не указан"}{item.deadline ? ` (${rem.text})` : ""}
                  </span>
                </div>

                {item.notes && (
                  <p className="text-xs text-slate-600 bg-slate-50 p-2 rounded-lg border border-slate-100 max-w-xl">
                    {item.notes}
                  </p>
                )}
              </div>

              {/* Right Column: Status select & Calendar actions */}
              <div className="flex items-center gap-2 flex-wrap sm:shrink-0 border-t sm:border-t-0 pt-3 sm:pt-0">
                <select
                  value={item.status}
                  onChange={(e) => handleUpdateStatus(item.id, e.target.value as any)}
                  className="text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                >
                  <option value="to_apply">К подаче</option>
                  <option value="applied">Подано</option>
                  <option value="interviewing">Собеседование</option>
                  <option value="offer">Оффер</option>
                  <option value="rejected">Отказ</option>
                </select>

                {/* Calendar actions (only when the source provided a real deadline) */}
                {item.deadline && (
                  <>
                    <button
                      onClick={() =>
                        generateIcsCalendar(
                          item.title,
                          item.company,
                          item.deadline,
                          item.url,
                          item.notes
                        )
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium"
                      title="Скачать .ics файл для Apple / Outlook / Google"
                    >
                      <Download className="w-3 h-3" />
                      <span>.ICS</span>
                    </button>

                    <a
                      href={getGoogleCalendarUrl(
                        item.title,
                        item.company,
                        item.deadline,
                        item.url
                      )}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-medium"
                      title="Добавить в Google Calendar"
                    >
                      <Calendar className="w-3 h-3" />
                      <span>Google Cal</span>
                    </a>
                  </>
                )}

                {item.url && (() => {
                  const validUrl = sanitizeVacancyUrl(item.url, item.title, item.company);
                  return (
                    <a
                      href={validUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                      title="Открыть страницу поиска / вакансии"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  );
                })()}

                <button
                  onClick={() => handleDeleteItem(item.id)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}

        {filteredItems.length === 0 && (
          <div className="text-center py-10 bg-white rounded-2xl border border-slate-200">
            <Calendar className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-xs font-semibold text-slate-700">Нет вакансий с выбранным статусом</p>
          </div>
        )}
      </div>

      {/* Add Item Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                Добавить вакансию в трекер
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddItem} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Название позиции *
                </label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Staff Engineer"
                  className="w-full text-xs px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Компания *
                </label>
                <input
                  type="text"
                  required
                  value={newCompany}
                  onChange={(e) => setNewCompany(e.target.value)}
                  placeholder="Spotify"
                  className="w-full text-xs px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Локация
                  </label>
                  <input
                    type="text"
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    placeholder="Remote / Stockholm"
                    className="w-full text-xs px-3 py-2 rounded-lg border border-slate-300"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Дедлайн подачи
                  </label>
                  <input
                    type="date"
                    value={newDeadline}
                    onChange={(e) => setNewDeadline(e.target.value)}
                    className="w-full text-xs px-3 py-2 rounded-lg border border-slate-300"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Ссылка на вакансию
                </label>
                <input
                  type="url"
                  value={newUrl}
                  onChange={(e) => setNewUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full text-xs px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Заметки
                </label>
                <textarea
                  rows={3}
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder="Особые требования, контакт рекрутера..."
                  className="w-full text-xs p-2.5 rounded-lg border border-slate-300"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-100"
                >
                  Отмена
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700"
                >
                  Сохранить
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
