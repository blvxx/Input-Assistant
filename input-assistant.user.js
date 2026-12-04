// ==UserScript==
// @name         Input Assistant
// @namespace    http://tampermonkey.net/
// @version      1.0.0
// @description  Assistive text entry tool for simulating human typing in web forms.
// @author       blvxx
// @match        *://*/*
// @grant        none
// @run-at       document-idle
// ==/UserScript==

(function() {
    'use strict';

    // --- Настройки ---
    const PANEL_ID = 'assist-input-panel';
    const MIN_DELAY = 50;
    const MAX_DELAY = 120;
    
    let isTyping = false;
    let isPaused = false;
    let currentIndex = 0;
    let targetElement = null;
    let textToType = '';
    let timerId = null;

    // --- Создание UI ---
    function createPanel() {
        if (document.getElementById(PANEL_ID)) return;

        const panel = document.createElement('div');
        panel.id = PANEL_ID;
        panel.style.cssText = `
            position: fixed !important;
            bottom: 20px !important;
            right: 20px !important;
            width: 300px !important;
            background: #2b2b2b !important;
            color: #fff !important;
            border-radius: 8px !important;
            padding: 15px !important;
            z-index: 999999 !important;
            font-family: sans-serif !important;
            box-shadow: 0 4px 12px rgba(0,0,0,0.5) !important;
            display: flex !important;
            flex-direction: column !important;
            gap: 10px !important;
        `;

        panel.innerHTML = `
            <div style="font-weight: bold; display: flex; justify-content: space-between;">
                <span>Input Assistant</span>
                <span id="ia-status" style="color: #aaa; font-size: 12px;">idle</span>
            </div>
            <textarea id="ia-textarea" style="width: 100%; height: 100px; box-sizing: border-box; background: #1e1e1e; color: #fff; border: 1px solid #444; border-radius: 4px; padding: 8px;" placeholder="Вставьте текст сюда..."></textarea>
            <div style="display: flex; gap: 5px;">
                <button id="ia-start" style="flex: 1; padding: 8px; background: #0078d4; color: white; border: none; border-radius: 4px; cursor: pointer;">▶ Ввести</button>
                <button id="ia-pause" style="flex: 1; padding: 8px; background: #ca5010; color: white; border: none; border-radius: 4px; cursor: pointer;">⏸ Пауза</button>
                <button id="ia-stop" style="flex: 1; padding: 8px; background: #d13438; color: white; border: none; border-radius: 4px; cursor: pointer;">⏹ Стоп</button>
            </div>
        `;

        document.body.appendChild(panel);

        // Слушатели
        document.getElementById('ia-start').addEventListener('click', startTyping);
        document.getElementById('ia-pause').addEventListener('click', togglePause);
        document.getElementById('ia-stop').addEventListener('click', stopTyping);
        
        // Сохранение текста
        const ta = document.getElementById('ia-textarea');
        ta.addEventListener('input', () => localStorage.setItem('ia_text', ta.value));
        ta.value = localStorage.getItem('ia_text') || '';
    }

    // --- Логика ввода ---
    function updateStatus(text) {
        document.getElementById('ia-status').textContent = text;
    }

    function getActiveInput() {
        const el = document.activeElement;
        if (!el) return null;
        if (el.tagName === 'TEXTAREA' || (el.tagName === 'INPUT' && el.type === 'text') || el.isContentEditable) {
            return el;
        }
        return null;
    }

    function startTyping() {
        if (isTyping) return;
        
        targetElement = getActiveInput();
        if (!targetElement) {
            alert('Сначала кликните в поле, куда нужно ввести текст!');
            return;
        }

        textToType = document.getElementById('ia-textarea').value;
        if (!textToType) return;

        isTyping = true;
        isPaused = false;
        updateStatus('typing...');
        typeNextChar();
    }

    function togglePause() {
        if (!isTyping) return;
        isPaused = !isPaused;
        updateStatus(isPaused ? 'paused' : 'typing...');
        if (!isPaused) typeNextChar();
    }

    function stopTyping() {
        isTyping = false;
        isPaused = false;
        currentIndex = 0;
        clearTimeout(timerId);
        updateStatus('idle');
    }

    function typeNextChar() {
        if (!isTyping || isPaused) return;

        if (currentIndex >= textToType.length) {
            stopTyping();
            updateStatus('done');
            return;
        }

        const char = textToType[currentIndex];
        
        // Эмуляция нажатия клавиши
        if (char === '\n') {
            simulateEnter(targetElement);
        } else {
            simulateChar(targetElement, char);
        }

        currentIndex++;
        
        const delay = Math.floor(Math.random() * (MAX_DELAY - MIN_DELAY + 1)) + MIN_DELAY;
        timerId = setTimeout(typeNextChar, delay);
    }

    function simulateChar(el, char) {
        const keyCode = char.charCodeAt(0);
        
        const keydown = new KeyboardEvent('keydown', { key: char, charCode: keyCode, keyCode: keyCode, bubbles: true });
        const keypress = new KeyboardEvent('keypress', { key: char, charCode: keyCode, keyCode: keyCode, bubbles: true });
        const input = new InputEvent('input', { data: char, inputType: 'insertText', bubbles: true });
        const keyup = new KeyboardEvent('keyup', { key: char, charCode: keyCode, keyCode: keyCode, bubbles: true });

        if (el.isContentEditable) {
            document.execCommand('insertText', false, char);
        } else {
            // Для React/Vue стандартный value не сработает, нужно использовать дескриптор нативного сеттера
            const nativeInputValueSetter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value").set;
            const nativeInputSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
            
            el.dispatchEvent(keydown);
            el.dispatchEvent(keypress);
            
            const newValue = el.value + char;
            if (el.tagName === 'TEXTAREA') {
                nativeInputValueSetter.call(el, newValue);
            } else {
                nativeInputSetter.call(el, newValue);
            }
            
            el.dispatchEvent(input);
            el.dispatchEvent(keyup);
        }
    }

    function simulateEnter(el) {
        const keydown = new KeyboardEvent('keydown', { key: 'Enter', keyCode: 13, bubbles: true });
        const keyup = new KeyboardEvent('keyup', { key: 'Enter', keyCode: 13, bubbles: true });
        
        el.dispatchEvent(keydown);
        if (el.tagName === 'TEXTAREA' || el.isContentEditable) {
            el.value += '\n';
            el.dispatchEvent(new InputEvent('input', { bubbles: true }));
        }
        el.dispatchEvent(keyup);
    }

    // Инициализация
    window.addEventListener('load', createPanel);
    // Если страница уже загружена
    if (document.readyState === 'complete') {
        createPanel();
    }

})();
