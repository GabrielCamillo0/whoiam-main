/**
 * Life Log — dynamic status list with i18n
 */
(function () {
  "use strict";

  var lifeLogItems = [
    { key: "lifeLog1" },
    { key: "lifeLog2" },
    { key: "lifeLog3" },
    { key: "lifeLog4" },
  ];

  function renderLifeLog() {
    var list = document.getElementById("life-log-list");
    if (!list) return;

    list.innerHTML = "";

    lifeLogItems.forEach(function (item) {
      var li = document.createElement("li");
      li.className = "life-log__item";
      li.setAttribute("role", "listitem");

      var dot = document.createElement("span");
      dot.className = "life-log__dot";
      dot.setAttribute("aria-hidden", "true");

      var text = document.createElement("span");
      text.className = "life-log__text";
      text.setAttribute("data-i18n", item.key);
      text.textContent = window.i18n ? window.i18n.t(item.key) : item.key;

      li.appendChild(dot);
      li.appendChild(text);
      list.appendChild(li);
    });
  }

  document.addEventListener("DOMContentLoaded", renderLifeLog);
  document.addEventListener("i18n:applied", renderLifeLog);
})();
