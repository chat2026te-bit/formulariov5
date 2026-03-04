document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("cambiosForm");

  // =========================
  //  POWER AUTOMATE ENDPOINT
  // =========================
  const FLOW_URL =
    "https://defaultf5b0d68214974db09019660035554e.72.environment.api.powerplatform.com:443/powerautomate/automations/direct/workflows/5c198562aeeb49a0bc3d8f3c1a78f866/triggers/manual/paths/invoke?api-version=1&sp=%2Ftriggers%2Fmanual%2Frun&sv=1.0&sig=cob_FbSuL5IBxw7ulxlJAJ4quu3HN3FJ1M6iRUE8y6M";

  // Gate / modo
  const modeGate = document.getElementById("modeGate");
  const formWrap = document.getElementById("formWrap");
  const btnIniciar = document.getElementById("btnIniciar");
  const btnCambiarTipo = document.getElementById("btnCambiarTipo");
  const modeOptions = document.getElementById("modeOptions");
  const selectedModeInput = document.getElementById("selectedMode");

  // Flows
  const certFlow = document.getElementById("certFlow");
  const implFlow = document.getElementById("implFlow");

  // Info general
  const secInfoDetails = document.getElementById("secInfoDetails");
  const nombresInput = document.getElementById("nombresCompletos");
  const numeroCambioInput = document.getElementById("numeroCambio");
  const numeroCambioWrap = document.getElementById("numeroCambioWrap");
  const q0 = document.getElementById("infoConfirm");
  const doneInfo = document.getElementById("doneInfo");

  // Certificación: secciones / wraps
  const secPreDetails = document.getElementById("secPreDetails");
  const secRevWrap = document.getElementById("secRevWrap");
  const secRevDetails = document.getElementById("secRevDetails");
  const secCertWrap = document.getElementById("secCertWrap");
  const secCertDetails = document.getElementById("secCertDetails");
  const secPersWrap = document.getElementById("secPersWrap");
  const secPersDetails = document.getElementById("secPersDetails");

  // Implementación: secciones / wraps
  const secImplDetails = document.getElementById("secImplDetails");
  const secPostWrap = document.getElementById("secPostWrap");
  const secPostDetails = document.getElementById("secPostDetails");

  // Mensajes
  const donePre = document.getElementById("donePre");
  const doneRev = document.getElementById("doneRev");
  const doneCert = document.getElementById("doneCert");
  const donePers = document.getElementById("donePers");
  const doneImpl = document.getElementById("doneImpl");
  const donePost = document.getElementById("donePost");

  // Botones
  const btnReset = document.getElementById("btnReset");
  const btnSubmit = form?.querySelector('button[type="submit"]');
  const btnPdf = document.getElementById("btnPdf");
  if (btnPdf) btnPdf.disabled = true;

  // ===== Pre requisitos blocks
  const preBlocks = [
    document.getElementById("pre1"),
    document.getElementById("pre2"),
    document.getElementById("pre3"),
    document.getElementById("pre4"),
  ].filter(Boolean);

  const pre_aut_coord = document.getElementById("pre_aut_coord");
  const pre_aut_banco = document.getElementById("pre_aut_banco");
  const pre_matriz_infra = document.getElementById("pre_matriz_infra");

  // CMDB
  const cmdbReasonWrap = document.getElementById("cmdbReasonWrap");
  const cmdbReason = document.getElementById("cmdbReason");
  const btnCmdbNext = document.getElementById("btnCmdbNext");

  // ===== Revisión / Cert / Personal / Impl / Post
  const revBlocks = Array.from(secRevDetails?.querySelectorAll(".q-block") || []);
  const certBlocks = Array.from(secCertDetails?.querySelectorAll(".q-block") || []);
  const persBlocks = Array.from(secPersDetails?.querySelectorAll(".q-block") || []);
  const implBlocks = Array.from(secImplDetails?.querySelectorAll(".q-block") || []);
  const postBlocks = Array.from(secPostDetails?.querySelectorAll(".q-block") || []);

  // ===== POST (condicional) referencias
  const post2 = document.getElementById("post2");
  const post2Done = document.getElementById("post2_done");
  const post2Radios = Array.from(document.querySelectorAll('input[name="post2_resp"]'));

  const post3 = document.getElementById("post3");
  const post3Done = document.getElementById("post3_done");
  const post3SiWrap = document.getElementById("post3_si");
  const post3NoWrap = document.getElementById("post3_no");
  const post3Detalle = document.getElementById("post3_detalle");
  const post3Just = document.getElementById("post3_justificacion");
  const btnPost3Si = document.getElementById("btnPost3Si");
  const btnPost3No = document.getElementById("btnPost3No");

  let selectedMode = null; // "CERTIFICACION" | "IMPLEMENTACION"

  // =========================
  // Helpers
  // =========================
  const show = (el) => el && el.classList.remove("hidden");
  const hide = (el) => el && el.classList.add("hidden");

  function getCheckbox(block) {
    return block?.querySelector('input[type="checkbox"]') || null;
  }

  function clearAllInputs(block) {
    if (!block) return;

    // checkboxes
    block.querySelectorAll('input[type="checkbox"]').forEach((cb) => (cb.checked = false));
    // radios
    block.querySelectorAll('input[type="radio"]').forEach((r) => (r.checked = false));
    // textareas
    block.querySelectorAll("textarea").forEach((t) => (t.value = ""));

    // ramas post3
    block.querySelectorAll("#post3_si, #post3_no").forEach((el) => el.classList.add("hidden"));
  }

  function hideBlockAndClear(block) {
    if (!block) return;
    hide(block);

    // limpia todo (checkbox/radio/textarea)
    clearAllInputs(block);

    // si es pre4 (CMDB) reseteo extra
    if (block.id === "pre4") {
      form.querySelectorAll('input[name="cmdb_aplica"]').forEach((r) => (r.checked = false));
      if (cmdbReason) cmdbReason.value = "";
      hide(cmdbReasonWrap);
      if (btnCmdbNext) btnCmdbNext.disabled = true;
    }
  }

  function resetBlocks(list) {
    list.forEach((b) => hideBlockAndClear(b));
  }

  function showFirst(list) {
    if (list[0]) show(list[0]);
  }

  function showNext(list, currentBlock) {
    const idx = list.indexOf(currentBlock);
    if (idx < 0) return;
    const next = list[idx + 1];
    if (next) show(next);
  }

  function clearFrom(list, startIndex) {
    for (let i = startIndex; i < list.length; i++) hideBlockAndClear(list[i]);
  }

  function getCmdbValue() {
    const r = form.querySelector('input[name="cmdb_aplica"]:checked');
    return r ? r.value : "";
  }

  function cmdbOk() {
    const v = getCmdbValue();
    if (v === "SI") return true;
    if (v === "NA") return !!cmdbReason?.value.trim();
    return false;
  }

  // =========================================
  // Validaciones base
  // =========================================
  function requiereNumeroCambio() {
    return true;
  }

  function setNumeroCambioVisibility() {
    if (!numeroCambioWrap) return;
    show(numeroCambioWrap);
    if (numeroCambioInput) numeroCambioInput.required = true;
  }

  function isDatosGeneralesValidos() {
    const okNombre = !!nombresInput?.value.trim();
    const okQ0 = !!q0?.checked;
    const okChg = !requiereNumeroCambio() || !!numeroCambioInput?.value.trim();
    return okNombre && okQ0 && okChg;
  }

  function allCheckedByBlocks(blocks, opts = {}) {
    for (const b of blocks) {
      if (!b) continue;

      if (opts.cmdbInPre && b.id === "pre4") {
        if (!cmdbOk()) return false;
        continue;
      }

      const cb = getCheckbox(b);
      if (!cb || !cb.checked) return false;
    }
    return true;
  }

  function isFlujoCompleto() {
    if (!selectedMode) return false;

    if (selectedMode === "CERTIFICACION") {
      return (
        allCheckedByBlocks(preBlocks, { cmdbInPre: true }) &&
        allCheckedByBlocks(revBlocks) &&
        allCheckedByBlocks(certBlocks) &&
        allCheckedByBlocks(persBlocks)
      );
    }

    // Implementación
    return allCheckedByBlocks(implBlocks) && allCheckedByBlocks(postBlocks);
  }

  function refreshSubmitState() {
    const ok = isDatosGeneralesValidos() && isFlujoCompleto();
    if (btnSubmit) btnSubmit.disabled = !ok;
    if (btnPdf) btnPdf.disabled = !ok;
  }

  // =========================================
  // RESET TOTAL -> vuelve al Gate
  // =========================================
  function resetAllToGate() {
    hide(formWrap);
    show(modeGate);
    hide(btnCambiarTipo);

    modeOptions?.querySelectorAll(".mode-card").forEach((b) => b.setAttribute("aria-pressed", "false"));
    selectedMode = null;
    if (selectedModeInput) selectedModeInput.value = "";

    hide(certFlow);
    hide(implFlow);

    form?.reset();

    // Ocultar todo lo secuencial
    resetBlocks(preBlocks);
    resetBlocks(revBlocks);
    resetBlocks(certBlocks);
    resetBlocks(persBlocks);
    resetBlocks(implBlocks);
    resetBlocks(postBlocks);

    hide(secRevWrap);
    hide(secCertWrap);
    hide(secPersWrap);
    hide(secPostWrap);

    // cerrar details
    if (secInfoDetails) secInfoDetails.open = true;
    if (secPreDetails) secPreDetails.open = false;
    if (secRevDetails) secRevDetails.open = false;
    if (secCertDetails) secCertDetails.open = false;
    if (secPersDetails) secPersDetails.open = false;
    if (secImplDetails) secImplDetails.open = false;
    if (secPostDetails) secPostDetails.open = false;

    // mensajes
    hide(doneInfo);
    hide(donePre);
    hide(doneRev);
    hide(doneCert);
    hide(donePers);
    hide(doneImpl);
    hide(donePost);

    hide(cmdbReasonWrap);
    if (btnCmdbNext) btnCmdbNext.disabled = true;

    setNumeroCambioVisibility();
    if (btnIniciar) btnIniciar.disabled = true;
    refreshSubmitState();
  }

  // INIT
  resetAllToGate();

  // =========================================
  // Selección modo por cards
  // =========================================
  modeOptions?.addEventListener("click", (e) => {
    const btn = e.target.closest(".mode-card");
    if (!btn) return;

    modeOptions.querySelectorAll(".mode-card").forEach((b) => b.setAttribute("aria-pressed", "false"));
    btn.setAttribute("aria-pressed", "true");

    selectedMode = btn.dataset.mode; // CERTIFICACION | IMPLEMENTACION
    if (selectedModeInput) selectedModeInput.value = selectedMode;

    setNumeroCambioVisibility();
    if (btnIniciar) btnIniciar.disabled = false;
    refreshSubmitState();
  });

  // =========================================
  // INICIAR
  // =========================================
  btnIniciar?.addEventListener("click", () => {
    if (!selectedMode) {
      alert("Seleccione Certificación o Implementación.");
      return;
    }

    hide(modeGate);
    show(formWrap);
    show(btnCambiarTipo);

    // reset secuencias
    resetBlocks(preBlocks);
    resetBlocks(revBlocks);
    resetBlocks(certBlocks);
    resetBlocks(persBlocks);
    resetBlocks(implBlocks);
    resetBlocks(postBlocks);

    hide(secRevWrap);
    hide(secCertWrap);
    hide(secPersWrap);
    hide(secPostWrap);

    hide(donePre);
    hide(doneRev);
    hide(doneCert);
    hide(donePers);
    hide(doneImpl);
    hide(donePost);

    hide(cmdbReasonWrap);
    if (btnCmdbNext) btnCmdbNext.disabled = true;

    setNumeroCambioVisibility();

    if (selectedMode === "CERTIFICACION") {
      show(certFlow);
      hide(implFlow);
      if (secPreDetails) secPreDetails.open = false;
    } else {
      show(implFlow);
      hide(certFlow);
      if (secImplDetails) secImplDetails.open = false;
    }

    if (secInfoDetails) secInfoDetails.open = true;
    secInfoDetails?.scrollIntoView({ behavior: "smooth", block: "start" });
    refreshSubmitState();
  });

  // CAMBIAR TIPO
  btnCambiarTipo?.addEventListener("click", resetAllToGate);

  // =========================================
  // q0 Confirmación info general
  // =========================================
  q0?.addEventListener("change", () => {
    const checked = !!q0.checked;

    if (!checked) {
      hide(doneInfo);

      resetBlocks(preBlocks);
      resetBlocks(revBlocks);
      resetBlocks(certBlocks);
      resetBlocks(persBlocks);
      resetBlocks(implBlocks);
      resetBlocks(postBlocks);

      hide(secRevWrap);
      hide(secCertWrap);
      hide(secPersWrap);
      hide(secPostWrap);

      hide(donePre);
      hide(doneRev);
      hide(doneCert);
      hide(donePers);
      hide(doneImpl);
      hide(donePost);

      if (secPreDetails) secPreDetails.open = false;
      if (secRevDetails) secRevDetails.open = false;
      if (secCertDetails) secCertDetails.open = false;
      if (secPersDetails) secPersDetails.open = false;
      if (secImplDetails) secImplDetails.open = false;
      if (secPostDetails) secPostDetails.open = false;

      hide(cmdbReasonWrap);
      if (btnCmdbNext) btnCmdbNext.disabled = true;

      refreshSubmitState();
      return;
    }

    if (!nombresInput?.value.trim()) {
      alert("Complete Nombres completos antes de continuar.");
      q0.checked = false;
      refreshSubmitState();
      return;
    }

    if (requiereNumeroCambio() && !numeroCambioInput?.value.trim()) {
      alert("Complete el N° de Control de Cambios antes de continuar.");
      q0.checked = false;
      refreshSubmitState();
      return;
    }

    show(doneInfo);

    if (selectedMode === "CERTIFICACION") {
      if (secPreDetails) secPreDetails.open = true;
      showFirst(preBlocks);
      secPreDetails?.scrollIntoView({ behavior: "smooth", block: "start" });
    } else if (selectedMode === "IMPLEMENTACION") {
      if (secImplDetails) secImplDetails.open = true;
      showFirst(implBlocks);
      secImplDetails?.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    refreshSubmitState();
  });

  // refrescar submit con inputs
  ["nombresCompletos", "numeroCambio"].forEach((id) => {
    document.getElementById(id)?.addEventListener("input", () => {
      refreshSubmitState();
    });
  });

  // =========================================
  // CMDB (SI/NA + razón) + avance manual con botón
  // =========================================
  form?.addEventListener("change", (e) => {
    const t = e.target;

    if (t && t.name === "cmdb_aplica") {
      const val = getCmdbValue();
      const pre4 = document.getElementById("pre4");

      if (val === "NA") {
        show(cmdbReasonWrap);
        if (btnCmdbNext) btnCmdbNext.disabled = !(cmdbReason?.value.trim());
      } else if (val === "SI") {
        hide(cmdbReasonWrap);
        if (cmdbReason) cmdbReason.value = "";
        if (btnCmdbNext) btnCmdbNext.disabled = true;

        if (pre4 && !pre4.classList.contains("hidden")) {
          showNext(preBlocks, pre4);
        }
      } else {
        hide(cmdbReasonWrap);
        if (btnCmdbNext) btnCmdbNext.disabled = true;
      }

      if (pre4 && !pre4.classList.contains("hidden")) {
        const idx = preBlocks.indexOf(pre4);

        if (!cmdbOk()) {
          clearFrom(preBlocks, idx + 1);
          hide(donePre);
          hide(secRevWrap);
          hide(secCertWrap);
          hide(secPersWrap);
          hide(doneRev);
          hide(doneCert);
          hide(donePers);
        }
      }

      refreshSubmitState();
    }
  });

  cmdbReason?.addEventListener("input", () => {
    if (getCmdbValue() === "NA" && btnCmdbNext) {
      btnCmdbNext.disabled = !(cmdbReason?.value.trim());
    }
    refreshSubmitState();
  });

  btnCmdbNext?.addEventListener("click", () => {
    if (getCmdbValue() !== "NA") return;

    if (!cmdbReason?.value.trim()) {
      alert("Especifique el motivo para N/A antes de continuar.");
      cmdbReason?.focus();
      return;
    }

    const pre4 = document.getElementById("pre4");
    if (!pre4) return;

    showNext(preBlocks, pre4);
    refreshPreCompletionGate();

    const idx = preBlocks.indexOf(pre4);
    const next = preBlocks[idx + 1];
    (next || secRevDetails)?.scrollIntoView({ behavior: "smooth", block: "start" });

    refreshSubmitState();
  });

  // =========================================
  // Lógica secuencial: Pre requisitos (checkbox)
  // =========================================
  [pre_aut_coord, pre_aut_banco, pre_matriz_infra].forEach((el) => {
    el?.addEventListener("change", () => {
      if (selectedMode !== "CERTIFICACION" || !q0.checked) return;

      const block = el.closest(".q-block");
      if (!block) return;

      if (!el.checked) {
        const idx = preBlocks.indexOf(block);
        clearFrom(preBlocks, idx + 1);

        hide(donePre);
        hide(secRevWrap);
        hide(secCertWrap);
        hide(secPersWrap);
        hide(doneRev);
        hide(doneCert);
        hide(donePers);

        if (secPreDetails) secPreDetails.open = true;
        if (secRevDetails) secRevDetails.open = false;
        if (secCertDetails) secCertDetails.open = false;
        if (secPersDetails) secPersDetails.open = false;

        refreshSubmitState();
        return;
      }

      showNext(preBlocks, block);
      refreshSubmitState();
    });
  });

  // =========================================
  // Secuencial genérico para listas por .q-block
  // =========================================
  function wireSequentialList(blocks, onComplete, onUncomplete) {
    blocks.forEach((block) => {
      const cb = getCheckbox(block);
      if (!cb) return;

      cb.addEventListener("change", () => {
        if (!q0.checked) {
          cb.checked = false;
          return;
        }

        const idx = blocks.indexOf(block);

        if (!cb.checked) {
          clearFrom(blocks, idx + 1);

          onUncomplete?.(block, cb);
          refreshSubmitState();
          return;
        }

        showNext(blocks, block);

        if (allCheckedByBlocks(blocks)) onComplete?.(block, cb);

        refreshSubmitState();
      });
    });
  }

  // =========================================
  // REGLAS DE TRANSICIÓN ENTRE SECCIONES
  // =========================================
  function tryOpenRevisionIfPreComplete() {
    if (!allCheckedByBlocks(preBlocks, { cmdbInPre: true })) return false;

    show(donePre);
    if (secPreDetails) secPreDetails.open = false;

    show(secRevWrap);
    if (secRevDetails) secRevDetails.open = true;

    resetBlocks(revBlocks);
    showFirst(revBlocks);

    secRevDetails?.scrollIntoView({ behavior: "smooth", block: "start" });
    return true;
  }

  function refreshPreCompletionGate() {
    if (selectedMode !== "CERTIFICACION" || !q0.checked) return;

    const p1 = pre_aut_coord?.checked;
    const p2 = pre_aut_banco?.checked;
    const p3 = pre_matriz_infra?.checked;

    if (p1 && p2 && p3 && cmdbOk()) {
      tryOpenRevisionIfPreComplete();
    } else {
      hide(donePre);
      hide(secRevWrap);
      hide(secCertWrap);
      hide(secPersWrap);
      hide(doneRev);
      hide(doneCert);
      hide(donePers);

      resetBlocks(revBlocks);
      resetBlocks(certBlocks);
      resetBlocks(persBlocks);

      if (secRevDetails) secRevDetails.open = false;
      if (secCertDetails) secCertDetails.open = false;
      if (secPersDetails) secPersDetails.open = false;
      if (secPreDetails) secPreDetails.open = true;
    }
  }

  form.addEventListener("change", (e) => {
    const t = e.target;
    if (
      t?.id === "pre_aut_coord" ||
      t?.id === "pre_aut_banco" ||
      t?.id === "pre_matriz_infra" ||
      t?.name === "cmdb_aplica"
    ) {
      refreshPreCompletionGate();
    }
  });

  // Revisión -> abre Cert
  wireSequentialList(
    revBlocks,
    () => {
      show(doneRev);
      if (secRevDetails) secRevDetails.open = false;

      show(secCertWrap);
      if (secCertDetails) secCertDetails.open = true;

      resetBlocks(certBlocks);
      showFirst(certBlocks);

      secCertDetails?.scrollIntoView({ behavior: "smooth", block: "start" });
    },
    () => {
      hide(doneRev);
      hide(secCertWrap);
      hide(secPersWrap);
      hide(doneCert);
      hide(donePers);

      resetBlocks(certBlocks);
      resetBlocks(persBlocks);

      if (secCertDetails) secCertDetails.open = false;
      if (secPersDetails) secPersDetails.open = false;
      if (secRevDetails) secRevDetails.open = true;
    }
  );

  // Cert -> abre Pers
  wireSequentialList(
    certBlocks,
    () => {
      show(doneCert);
      if (secCertDetails) secCertDetails.open = false;

      show(secPersWrap);
      if (secPersDetails) secPersDetails.open = true;

      resetBlocks(persBlocks);
      showFirst(persBlocks);

      secPersDetails?.scrollIntoView({ behavior: "smooth", block: "start" });
    },
    () => {
      hide(doneCert);
      hide(secPersWrap);
      hide(donePers);

      resetBlocks(persBlocks);

      if (secPersDetails) secPersDetails.open = false;
      if (secCertDetails) secCertDetails.open = true;
    }
  );

  // Pers -> final
  wireSequentialList(persBlocks, () => show(donePers), () => hide(donePers));

  // Impl -> abre Post
  wireSequentialList(
    implBlocks,
    () => {
      show(doneImpl);
      if (secImplDetails) secImplDetails.open = false;

      show(secPostWrap);
      if (secPostDetails) secPostDetails.open = true;

      resetBlocks(postBlocks);
      showFirst(postBlocks);

      secPostDetails?.scrollIntoView({ behavior: "smooth", block: "start" });
    },
    () => {
      hide(doneImpl);
      hide(secPostWrap);
      hide(donePost);

      resetBlocks(postBlocks);

      if (secPostDetails) secPostDetails.open = false;
      if (secImplDetails) secImplDetails.open = true;
    }
  );

  // =========================================
  // ✅ POST IMPLEMENTACIÓN (SI/NO + textarea + CONTINUAR)
  // =========================================
  function resetPostConditionalUI() {
    // limpia radios
    post2Radios.forEach((r) => (r.checked = false));
    // limpia textareas
    if (post3Detalle) post3Detalle.value = "";
    if (post3Just) post3Just.value = "";
    // oculta ramas
    hide(post3SiWrap);
    hide(post3NoWrap);
    // desmarca "done"
    if (post2Done) post2Done.checked = false;
    if (post3Done) post3Done.checked = false;
  }

  function showPost3Branch(val) {
    hide(post3SiWrap);
    hide(post3NoWrap);

    if (post3Detalle) post3Detalle.value = "";
    if (post3Just) post3Just.value = "";
    if (post3Done) post3Done.checked = false;

    if (val === "SI") show(post3SiWrap);
    if (val === "NO") show(post3NoWrap);
  }

  // Al elegir SI/NO en post2 -> marca done y avanza (muestra post3)
  post2Radios.forEach((r) => {
    r.addEventListener("change", () => {
      if (selectedMode !== "IMPLEMENTACION") return;
      if (!q0.checked) return;

      const val = r.value; // SI | NO

      // Si ya había avanzado y cambia respuesta, limpia desde post3 en adelante
      const idxPost2 = postBlocks.indexOf(post2);
      if (idxPost2 >= 0) {
        clearFrom(postBlocks, idxPost2 + 1);
      }

      // Marca post2 como completado y dispara el flujo normal
      if (post2Done) {
        post2Done.checked = true;
        post2Done.dispatchEvent(new Event("change", { bubbles: true }));
      }

      // Asegura post3 visible y muestra rama
      show(post3);
      showPost3Branch(val);

      refreshSubmitState();
    });
  });

  function continuePost3(isSi) {
    if (selectedMode !== "IMPLEMENTACION") return;
    if (!q0.checked) return;

    const txt = isSi ? (post3Detalle?.value || "").trim() : (post3Just?.value || "").trim();
    if (!txt) {
      alert("Por favor complete el campo antes de continuar.");
      (isSi ? post3Detalle : post3Just)?.focus();
      return;
    }

    // Marca post3 como completado y dispara el flujo (muestra post4)
    if (post3Done) {
      post3Done.checked = true;
      post3Done.dispatchEvent(new Event("change", { bubbles: true }));
    }

    refreshSubmitState();
  }

  btnPost3Si?.addEventListener("click", () => continuePost3(true));
  btnPost3No?.addEventListener("click", () => continuePost3(false));

  // Post -> final (con regla extra al desmarcar post2_done/post3_done)
  wireSequentialList(
    postBlocks,
    () => show(donePost),
    (block, cb) => {
      hide(donePost);

      // Si desmarcan post2_done o post3_done, resetea UI condicional
      if (cb?.id === "post2_done" || cb?.id === "post3_done") {
        resetPostConditionalUI();
      }

      // Si desmarcan post1_check, también cae todo post2..post5 por el clearFrom ya hecho
      refreshSubmitState();
    }
  );

  // =========================================
  // Reset vuelve al gate
  // =========================================
  btnReset?.addEventListener("click", () => {
    setTimeout(() => resetAllToGate(), 0);
  });

  // =========================================
  // ENVIAR (Flow)
  // =========================================
  async function sendToPowerAutomate(payload) {
    const res = await fetch(FLOW_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const txt = await res.text().catch(() => "");
      throw new Error(`HTTP ${res.status} ${txt}`);
    }
    return await res.text().catch(() => "");
  }

  function buildPayload() {
    const post2Resp = document.querySelector('input[name="post2_resp"]:checked')?.value || "";

    return {
      selectedMode: selectedMode || "",
      nombresCompletos: (nombresInput?.value || "").trim(),
      numeroCambio: (numeroCambioInput?.value || "").trim(),
      infoConfirm: !!q0?.checked,

      pre_aut_coord: !!pre_aut_coord?.checked,
      pre_aut_banco: !!pre_aut_banco?.checked,
      pre_matriz_infra: !!pre_matriz_infra?.checked,

      cmdb_aplica: getCmdbValue(), // SI | NA
      cmdb_reason: (cmdbReason?.value || "").trim(),

      rev: revBlocks.map((b) => !!getCheckbox(b)?.checked),
      cert: certBlocks.map((b) => !!getCheckbox(b)?.checked),
      pers: persBlocks.map((b) => !!getCheckbox(b)?.checked),
      impl: implBlocks.map((b) => !!getCheckbox(b)?.checked),

      // ✅ POST (incluye condicional)
      post: postBlocks.map((b) => !!getCheckbox(b)?.checked),
      post2_resp: post2Resp,
      post3_detalle: (post3Detalle?.value || "").trim(),
      post3_justificacion: (post3Just?.value || "").trim(),

      formVersion: "TCS-POST-CONDICIONAL",
      source: window.location.href,
    };
  }

  form?.addEventListener("submit", async (e) => {
    e.preventDefault();

    if (btnSubmit?.disabled) {
      alert("Complete el formulario para habilitar ENVIAR.");
      return;
    }

    const payload = buildPayload();

    const prevText = btnSubmit?.innerText;
    if (btnSubmit) btnSubmit.disabled = true;
    if (btnSubmit) btnSubmit.innerText = "ENVIANDO...";

    try {
      await sendToPowerAutomate(payload);
      alert("Datos enviados correctamente");
    } catch (err) {
      console.error(err);
      alert("No se pudo guardar. Revisa el Flow y permisos.");
    } finally {
      if (btnSubmit) btnSubmit.innerText = prevText || "ENVIAR";
      refreshSubmitState();
    }
  });

  // =========================================
  // PDF (mantengo tu lógica original)
  // Nota: si quieres que el PDF incluya el texto del post2/post3,
  // lo agrego debajo como filas extra.
  // =========================================
  function safeText(v) {
    return (v || "").toString().replace(/\s+/g, " ").trim();
  }

  function getLabelTextFromBlock(block) {
    if (!block) return "";
    const label = block.querySelector("label");
    if (!label) return "";
    const clone = label.cloneNode(true);
    const input = clone.querySelector("input");
    if (input) input.remove();
    return safeText(clone.textContent);
  }

  function isCheckedBlock(block) {
    const cb = block?.querySelector('input[type="checkbox"]');
    return !!cb?.checked;
  }

  function rowForBlock(block, forcedChecked = null, forcedText = null) {
    const txt = forcedText ?? getLabelTextFromBlock(block);
    const checked = forcedChecked !== null ? forcedChecked : isCheckedBlock(block);
    const mark = checked ? "X" : "";
    return [txt, mark];
  }

  function hasRows(rows) {
    return Array.isArray(rows) && rows.length > 0;
  }

  function drawCheck(doc, cell) {
    const x = cell.x;
    const y = cell.y;
    const w = cell.width;
    const h = cell.height;

    const cx = x + w / 2;
    const cy = y + h / 2;

    doc.setLineWidth(2);
    doc.setDrawColor(0);
    doc.line(cx - 10, cy + 2, cx - 2, cy + 10);
    doc.line(cx - 2, cy + 10, cx + 12, cy - 6);
  }

  function buildPdfData() {
    const nombre = safeText(nombresInput?.value);
    const numeroCambio = safeText(numeroCambioInput?.value);

    const infoGeneral = [[
      "Confirmo que el nombre y número de control de cambio son correctos",
      q0?.checked ? "X" : ""
    ]];

    const preRows = [];
    preBlocks.forEach((b) => {
      if (!b) return;
      if (b.id === "pre4") return;
      preRows.push(rowForBlock(b));
    });

    const cmdbVal = getCmdbValue();
    const cmdbLabel = "Aplica Matriz de CMDB?";
    if (cmdbVal === "SI") {
      preRows.push([`${cmdbLabel} SI`, "X"]);
    } else if (cmdbVal === "NA") {
      const reason = safeText(cmdbReason?.value);
      preRows.push([`${cmdbLabel} N/A`, reason ? "X" : ""]);
      if (reason) preRows.push([`Motivo N/A: ${reason}`, ""]);
    } else {
      preRows.push([`${cmdbLabel} (No seleccionado)`, ""]);
    }

    const revRows = revBlocks.map((b) => rowForBlock(b)).filter((r) => r[0]);
    const certRows = certBlocks.map((b) => rowForBlock(b)).filter((r) => r[0]);
    const persRows = persBlocks.map((b) => rowForBlock(b)).filter((r) => r[0]);

    const implRows = implBlocks.map((b) => rowForBlock(b)).filter((r) => r[0]);

    // Post: sacamos filas visibles (post2/post3 son "done" ocultos, no sirven como texto)
    // ✅ POST ORDENADO (1,2,3,4,5)
    const resp = document.querySelector('input[name="post2_resp"]:checked')?.value || "";
    const det = safeText(post3Detalle?.value);
    const jus = safeText(post3Just?.value);

    const postRows = [];

    // 1) post1
    const b1 = document.getElementById("post1");
    if (b1) postRows.push(rowForBlock(b1));

    // 2) post2 (fila informativa)
    if (resp) {
      postRows.push([`2. Pruebas funcionales realizadas? Respuesta: ${resp}`, ""]);
    } else {
      // opcional: si quieres que aparezca aunque no haya respuesta
      // postRows.push([`2. Pruebas funcionales realizadas? (Sin respuesta)`, ""]);
    }

    // 3) post3 (detalle / justificación)
    if (resp === "SI" && det) postRows.push([`3. Detalle pruebas: ${det}`, ""]);
    if (resp === "NO" && jus) postRows.push([`3. Justificación: ${jus}`, ""]);

    // 4) post4
    const b4 = document.getElementById("post4");
    if (b4) postRows.push(rowForBlock(b4));

    // 5) post5
    const b5 = document.getElementById("post5");
    if (b5) postRows.push(rowForBlock(b5));

    return {
      nombre,
      numeroCambio,
      selectedMode,
      infoGeneral,
      preRows,
      revRows,
      certRows,
      persRows,
      implRows,
      postRows
    };
  }

  function generatePdf() {
    if (btnPdf?.disabled) {
      alert("Complete el formulario para habilitar la descarga del PDF.");
      return;
    }
    if (!window.jspdf?.jsPDF) {
      alert("No se cargó jsPDF. Verifique que los <script> CDN estén en el HTML.");
      return;
    }

    const data = buildPdfData();

    if (!data.nombre) {
      alert("Complete 'Nombres completos' antes de generar el PDF.");
      return;
    }
    if (requiereNumeroCambio() && !data.numeroCambio) {
      alert("Complete 'N° de Control de Cambios' antes de generar el PDF.");
      return;
    }

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit: "pt", format: "a4" });

    const pageW = doc.internal.pageSize.getWidth();
    const margin = 28;

    doc.setFillColor(11, 95, 255);
    doc.rect(margin, 22, pageW - margin * 2, 34, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(255);
    doc.text("CHECKLIST GESTIÓN DE CAMBIOS TCS", pageW / 2, 44, { align: "center" });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(0);
    doc.text(`Nombres completos: ${data.nombre}`, margin, 78);
    doc.text(`N° de Control de Cambios: ${data.numeroCambio}`, margin, 94);

    let cursorY = 110;

    function drawSection(title, rows) {
      doc.autoTable({
        startY: cursorY,
        head: [[title, ""]],
        body: rows,
        theme: "grid",
        margin: { left: margin, right: margin },
        styles: { font: "helvetica", fontSize: 9, cellPadding: 6, valign: "top", textColor: 0, overflow: "linebreak" },
        headStyles: { fillColor: [231, 241, 255], textColor: 0, fontStyle: "bold" },
        columnStyles: {
          0: { cellWidth: pageW - margin * 2 - 70, overflow: "linebreak" },
          1: { cellWidth: 70, halign: "center", valign: "middle" }
        },
        didParseCell: function (d) {
          if (d.section === "body" && d.column.index === 1) {
            if ((d.cell.raw || "").toString() === "X") d.cell.text = [""];
          }
        },
        didDrawCell: function (d) {
          if (d.section === "body" && d.column.index === 1) {
            const raw = (d.cell.raw || "").toString();
            if (raw === "X") drawCheck(doc, d.cell);
          }
        }
      });

      cursorY = doc.lastAutoTable.finalY + 10;
    }

    drawSection("1. INFORMACIÓN GENERAL", data.infoGeneral);

    if (data.selectedMode === "CERTIFICACION") {
      if (hasRows(data.preRows)) drawSection("2. PRE REQUISITOS GESTIÓN DE CAMBIOS TCS", data.preRows);
      if (hasRows(data.revRows)) drawSection("3. REVISIÓN GENERAL DEL CAMBIO", data.revRows);
      if (hasRows(data.certRows)) drawSection("4. CERTIFICACIÓN DE TAREAS", data.certRows);
      if (hasRows(data.persRows)) drawSection("5. PERSONAL ASIGNADO", data.persRows);
    } else {
      if (hasRows(data.implRows)) drawSection("2. IMPLEMENTACIÓN", data.implRows);
      if (hasRows(data.postRows)) drawSection("3. POST IMPLEMENTACIÓN", data.postRows);
    }

    const fileName = `Checklist_${data.numeroCambio}_${data.nombre.replace(/\s+/g, "_")}.pdf`;
    doc.save(fileName);
  }

  btnPdf?.addEventListener("click", generatePdf);

  refreshSubmitState();
});