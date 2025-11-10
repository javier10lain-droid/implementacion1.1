// src/components/SurgeryRecordForm..js
import React, { useEffect, useState } from "react";
import { X, Brush, Trash2, CheckCircle2, AlertTriangle } from "lucide-react";
import "../CSS/SurgeryRecordForm.css";

// 🔗 APIs para dueños, mascotas y usuarios
import { getOwners } from "../apis/ownersApi";
import { getPets } from "../apis/petsApi";
import { getUsers } from "../apis/usersApi";

export default function SurgeryRecordForm({ onClose, onSave, editData, onLink }) {
  const [form, setForm] = useState({
    id: undefined,
    type: "Expediente Cirugía",
    color: "#d44",
    ownerId: "",
    owner: "",
    ownerPhone: "",
    identityNumber: "",
    petId: "",
    pet: "",
    branch: "",
    dateTime: "",
    species: "",
    breed: "",
    gender: "",
    birthDate: "",
    caseDescription: "",
    risk1: "",
    risk2: "",
    risk3: "",
    risk4: "",
    risk5: "",
    risk6: "",
    doctor: "",
    date: "",
    surgeryType: "",
    anesthetic: "",
    notes: "",
    images: [],
  });

  const [owners, setOwners] = useState([]);
  const [pets, setPets] = useState([]);
  const [filteredPets, setFilteredPets] = useState([]);
  const [doctors, setDoctors] = useState([]);

  const [errors, setErrors] = useState({});
  const [viewer, setViewer] = useState(null);
  const [notif, setNotif] = useState(null);
  const [confirmModal, setConfirmModal] = useState(null);
  const [closing, setClosing] = useState(false);

  // ---------------------------------------------------------
  // ⏰ Cargar fecha/hora y datos iniciales
  // ---------------------------------------------------------
  useEffect(() => {
    const nowISO = new Date().toISOString().slice(0, 16);
    setForm((f) => {
      const merged = editData ? { ...f, ...editData } : { ...f };
      if (!editData || !editData.dateTime) merged.dateTime = nowISO;
      return merged;
    });

    // 🔄 Cargar dueños, mascotas y doctores
    async function fetchData() {
      try {
        const [ownersData, petsData, usersData] = await Promise.all([
          getOwners(),
          getPets(),
          getUsers(),
        ]);

       const doctorList = usersData.filter(
        (u) => u.role?.toLowerCase() === "veterinario"
         );

        setOwners(ownersData);
        setPets(petsData);
        setDoctors(doctorList);
      } catch (error) {
        console.error("❌ Error cargando datos:", error);
      }
    }

    fetchData();
  }, [editData]);

  // ---------------------------------------------------------
  // 🧩 Normalizar IDs y filtrar mascotas
  // ---------------------------------------------------------
  const normId = (v) => {
    if (!v) return "";
    if (typeof v === "string") return v;
    if (typeof v === "object") {
      if (v._id) return String(v._id);
      if (v.$oid) return String(v.$oid);
    }
    return "";
  };

  useEffect(() => {
    if (!form.ownerId) {
      setFilteredPets([]);
      return;
    }
    const ownerIdStr = normId(form.ownerId);
    const list = pets.filter((p) => normId(p.ownerId) === ownerIdStr);
    setFilteredPets(list);
  }, [form.ownerId, pets]);

  // ---------------------------------------------------------
  // ✏️ Manejo de cambios
  // ---------------------------------------------------------
  function change(e) {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  }

  // ---------------------------------------------------------
  // ♻️ Resetear formulario
  // ---------------------------------------------------------
  function reset() {
    setForm({
      id: undefined,
      type: "Expediente Cirugía",
      color: "#d44",
      ownerId: "",
      owner: "",
      ownerPhone: "",
      identityNumber: "",
      petId: "",
      pet: "",
      branch: "Sucursal Central",
      dateTime: new Date().toISOString().slice(0, 16),
      species: "",
      breed: "",
      gender: "",
      birthDate: "",
      caseDescription: "",
      risk1: "",
      risk2: "",
      risk3: "",
      risk4: "",
      risk5: "",
      risk6: "",
      doctor: "",
      date: "",
      surgeryType: "",
      anesthetic: "",
      notes: "",
      images: [],
    });
    setErrors({});
    showNotif("success", "Formulario reiniciado correctamente");
  }

  // ---------------------------------------------------------
  // ✅ Validación
  // ---------------------------------------------------------
  function validate() {
    const required = [
      "ownerId",
      "ownerPhone",
      "identityNumber",
      "petId",
      "branch",
      "dateTime",
      "species",
      "breed",
      "gender",
      "birthDate",
      "caseDescription",
      "doctor",
      "surgeryType",
      "risk1",
      "risk2",
      "risk3",
      "risk4",
      "risk5",
      "risk6",
      "notes",
    ];

    const newErrors = {};
    required.forEach((key) => {
      const val = form[key];
      if (!val || (typeof val === "string" && val.trim() === "")) {
        newErrors[key] = "⚠️ Requerido";
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  // ---------------------------------------------------------
  // 🔒 Cerrar modal
  // ---------------------------------------------------------
  const handleClose = () => {
    setClosing(true);
    setTimeout(() => onClose?.(), 250);
  };

  // ---------------------------------------------------------
  // 🔔 Notificaciones
  // ---------------------------------------------------------
  function showNotif(type, text) {
    setNotif({ type, text });
    setTimeout(() => setNotif(null), 2500);
  }

  // ---------------------------------------------------------
  // 📸 Imágenes
  // ---------------------------------------------------------
  function onPickImage(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setForm((f) => ({
      ...f,
      images: [...f.images, { id: `${Date.now()}`, url }],
    }));
    e.target.value = "";
    showNotif("success", "📸 Imagen cargada exitosamente");
  }

  function askRemoveImage(img) {
    setConfirmModal(img);
  }

  function confirmRemoveImage() {
    if (!confirmModal) return;
    setForm((f) => ({
      ...f,
      images: f.images.filter((i) => i.id !== confirmModal.id),
    }));
    setConfirmModal(null);
    showNotif("delete", "Imagen eliminada correctamente");
  }

  // ---------------------------------------------------------
  // 💾 Guardar
  // ---------------------------------------------------------
  function submit(e) {
    e.preventDefault();
    if (!validate()) {
      showNotif("delete", "Expediente quirúrgico incompleto");
      return;
    }

    const isEditing = !!form.id;
    const onlyDate = form.dateTime
      ? form.dateTime.slice(0, 10)
      : new Date().toISOString().slice(0, 10);

    const payload = {
      ...form,
      tipo: "cirugia",
      typeLabel: "Expediente Cirugía",
      color: "#ef4444",
      date: onlyDate,
    };

    onSave(payload);

    showNotif(
      "success",
      isEditing
        ? "✏️ Expediente quirúrgico actualizado con éxito"
        : "💾 Expediente quirúrgico creado correctamente"
    );
  }

  // ---------------------------------------------------------
  // 🧱 Renderizado
  // ---------------------------------------------------------
  return (
    <div className={`surgery-modal-overlay ${closing ? "closing" : ""}`}>
      <div className={`surgery-modal ${closing ? "closing" : ""}`}>
        <div className="modal-header">
          <h2>Expediente Quirúrgico</h2>
          <button className="close" onClick={handleClose}>
            <X size={20} />
          </button>
          <button className="clean" onClick={reset}>
            <Brush size={18} />
          </button>
        </div>

        <form onSubmit={submit}>
          {/* 🔹 Dueño */}
          <div className="row-3">
            <label className={`field ${errors.ownerId ? "error" : ""}`}>
              <span>Dueño</span>
              <select
                name="ownerId"
                value={form.ownerId}
                onChange={(e) => {
                  const ownerId = e.target.value;
                  const selectedOwner = owners.find((o) => normId(o._id) === ownerId);
                  setForm((f) => ({
                    ...f,
                    ownerId,
                    owner: selectedOwner?.full_name || "",
                    ownerPhone: selectedOwner?.phone || "",
                    identityNumber: selectedOwner?.dni || "",
                    petId: "",
                    pet: "",
                    species: "",
                    breed: "",
                    gender: "",
                  }));
                }}
              >
                <option value="">Seleccione un dueño</option>
                {owners.map((o) => (
                  <option key={normId(o._id)} value={normId(o._id)}>
                    {o.full_name}
                  </option>
                ))}
              </select>
              {errors.ownerId && <small>{errors.ownerId}</small>}
            </label>

            {/* Teléfono */}
            <label className={`field ${errors.ownerPhone ? "error" : ""}`}>
              <span>Teléfono del propietario</span>
              <input
                name="ownerPhone"
                value={form.ownerPhone}
                readOnly
                placeholder="+504 XXXX-XXXX"
              />
              {errors.ownerPhone && <small>{errors.ownerPhone}</small>}
            </label>

            {/* Identidad */}
            <label className={`field ${errors.identityNumber ? "error" : ""}`}>
              <span>Número de identidad o pasaporte</span>
              <input
                name="identityNumber"
                value={form.identityNumber}
                readOnly
                placeholder="Ej: 0801-1980-12345 o AB1234567"
              />
              {errors.identityNumber && <small>{errors.identityNumber}</small>}
            </label>
          </div>

          {/* 🔹 Mascota, Sucursal, Fecha */}
          <div className="row-3">
            <label className={`field ${errors.petId ? "error" : ""}`}>
              <span>Nombre de la Mascota</span>
              <select
                name="petId"
                value={form.petId}
                onChange={(e) => {
                  const petId = e.target.value;
                  const p = pets.find((x) => normId(x._id) === petId);
                  setForm((f) => ({
                    ...f,
                    petId,
                    pet: p?.nombre || "",
                    species: p?.especie || "",
                    breed: p?.raza || "",
                    gender: p?.sexo || "",
                  }));
                }}
              >
                <option value="">Seleccione una mascota</option>
                {filteredPets.map((p) => (
                  <option key={normId(p._id)} value={normId(p._id)}>
                    {p.nombre}
                  </option>
                ))}
              </select>
              {errors.petId && <small>{errors.petId}</small>}
            </label>

            {/* Sucursal */}
            <label className={`field ${errors.branch ? "error" : ""}`}>
              <span>Sucursal</span>
              <input
                name="branch"
                value={form.branch}
                onChange={change}
                placeholder="Sucursal Central"
              />
              {errors.branch && <small>{errors.branch}</small>}
            </label>

            {/* Fecha */}
            <label className={`field ${errors.dateTime ? "error" : ""}`}>
              <span>Fecha y hora</span>
              <input
                type="datetime-local"
                name="dateTime"
                value={form.dateTime}
                onChange={change}
              />
              {errors.dateTime && <small>{errors.dateTime}</small>}
            </label>
          </div>

          {/* 🔹 Especie, Raza, Sexo */}
          <div className="row-3">
            <label className={`field ${errors.species ? "error" : ""}`}>
              <span>Especie</span>
              <input
                name="species"
                value={form.species}
                readOnly
                placeholder="Perro, Gato…"
              />
              {errors.species && <small>{errors.species}</small>}
            </label>

            <label className={`field ${errors.breed ? "error" : ""}`}>
              <span>Raza</span>
              <input
                name="breed"
                value={form.breed}
                readOnly
                placeholder="Labrador, Siames…"
              />
              {errors.breed && <small>{errors.breed}</small>}
            </label>

            <label className={`field ${errors.gender ? "error" : ""}`}>
              <span>Sexo</span>
              <input
                name="gender"
                value={form.gender}
                readOnly
                placeholder="Macho / Hembra"
              />
              {errors.gender && <small>{errors.gender}</small>}
            </label>
          </div>

          {/* 🔹 Fecha nacimiento, Doctor, Tipo cirugía */}
          <div className="row-3">
            <label className={`field ${errors.birthDate ? "error" : ""}`}>
              <span>Fecha de nacimiento</span>
              <input
                type="date"
                name="birthDate"
                value={form.birthDate}
                onChange={change}
              />
              {errors.birthDate && <small>{errors.birthDate}</small>}
            </label>

            {/* Doctor Responsable */}
            <label className={`field ${errors.doctor ? "error" : ""}`}>
              <span>Doctor Responsable</span>
              <select
                name="doctor"
                value={form.doctor}
                onChange={change}
              >
                <option value="">Seleccione un doctor</option>
                {doctors.map((d) => (
                  <option key={d._id} value={d.full_name}>
                    {d.full_name}
                  </option>
                ))}
              </select>
              {errors.doctor && <small>{errors.doctor}</small>}
            </label>

            {/* Tipo de Cirugía */}
            <label className={`field ${errors.surgeryType ? "error" : ""}`}>
              <span>Tipo de Cirugía</span>
              <input
                name="surgeryType"
                value={form.surgeryType}
                onChange={change}
                placeholder="Ej: Esterilización"
              />
              {errors.surgeryType && <small>{errors.surgeryType}</small>}
            </label>
          </div>

          {/* 🔹 Descripción */}
          <label className={`field ${errors.caseDescription ? "error" : ""}`}>
            <span>Descripción del Caso</span>
            <textarea
              name="caseDescription"
              value={form.caseDescription}
              onChange={change}
              placeholder="Describa el caso clínico…"
            />
            {errors.caseDescription && <small>{errors.caseDescription}</small>}
          </label>

          {/* 🔹 Riesgos */}
          <div className="risk-section">
            <div className="row-3">
              {["1", "2", "3"].map((n) => (
                <label className={`field ${errors[`risk${n}`] ? "error" : ""}`} key={n}>
                  <span>Riesgo {n}</span>
                  <input
                    name={`risk${n}`}
                    value={form[`risk${n}`]}
                    onChange={change}
                    placeholder={`Detalle para riesgo ${n}`}
                  />
                  {errors[`risk${n}`] && <small>{errors[`risk${n}`]}</small>}
                </label>
              ))}
            </div>

            <div className="row-3">
              {["4", "5", "6"].map((n) => (
                <label className={`field ${errors[`risk${n}`] ? "error" : ""}`} key={n}>
                  <span>Riesgo {n}</span>
                  <input
                    name={`risk${n}`}
                    value={form[`risk${n}`]}
                    onChange={change}
                    placeholder={`Detalle para riesgo ${n}`}
                  />
                  {errors[`risk${n}`] && <small>{errors[`risk${n}`]}</small>}
                </label>
              ))}
            </div>
          </div>

          {/* 🔹 Notas */}
          <label className={`field ${errors.notes ? "error" : ""}`}>
            <span>Notas</span>
            <textarea
              name="notes"
              value={form.notes || ""}
              onChange={change}
              placeholder="Observaciones adicionales…"
            />
            {errors.notes && <small>{errors.notes}</small>}
          </label>

          {/* 🔹 Imágenes */}
          <div className="images">
            {form.images.map((img) => (
              <div className="thumb" key={img.id}>
                <img src={img.url} alt="" onClick={() => setViewer(img.url)} />
                <button
                  type="button"
                  className="trash"
                  onClick={() => askRemoveImage(img)}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>

          {/* 🔹 Botones */}
          <div className="buttons-grid">
            <label className="ghost">
              Importar Imagen
              <input type="file" accept="image/*" onChange={onPickImage} hidden />
            </label>
            <button type="button" className="ghost" onClick={() => onLink?.("general", form)}>
              Expediente General
            </button>
            <button type="button" className="ghost" onClick={() => onLink?.("care", form)}>
              Cuidados En Casa
            </button>
          </div>

          <div className="footer">
            <button type="button" className="secondary" onClick={handleClose}>
              Cancelar
            </button>
            <button type="submit" className="primary">
              {form.id ? "Actualizar" : "Guardar"}
            </button>
          </div>
        </form>
      </div>

      {/* 🔎 Visor Imagen */}
      {viewer && (
        <div
          className="img-overlay"
          onMouseDown={(e) => {
            if (e.target.classList.contains("img-overlay")) setViewer(null);
          }}
        >
          <div className="img-viewer" onMouseDown={(e) => e.stopPropagation()}>
            <img src={viewer} alt="" />
            <button className="img-close" onClick={() => setViewer(null)}>
              <X size={20} />
            </button>
          </div>
        </div>
      )}

      {/* 🔔 Notificación */}
      {notif && (
        <div className={`notif ${notif.type}`}>
          {notif.type === "success" && <CheckCircle2 size={22} />}
          {notif.type === "delete" && <AlertTriangle size={22} />}
          <span>{notif.text}</span>
        </div>
      )}

      {/* 🗑️ Confirmación eliminación */}
      {confirmModal && (
        <div
          className="delete-overlay"
          onMouseDown={(e) => {
            if (e.target.classList.contains("delete-overlay")) setConfirmModal(null);
          }}
        >
          <div className="delete-modal" onMouseDown={(e) => e.stopPropagation()}>
            <AlertTriangle size={40} color="#ff4444" />
            <h3>¿Eliminar esta imagen?</h3>
            <p>Esta acción no se puede deshacer.</p>
            <div className="confirm-btns">
              <button className="btn-yes" onClick={confirmRemoveImage}>
                Sí, eliminar
              </button>
              <button className="btn-no" onClick={() => setConfirmModal(null)}>
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
