// ========================================
// PARTY MANAGEMENT MODULE
// ========================================

// Race and Class options
const RACES = ['Human', 'Elf', 'Dwarf', 'Halfling', 'Gnome', 'Half-Elf', 'Half-Orc', 'Tiefling', 'Dragonborn',
               'Aasimar', 'Goliath', 'Tabaxi', 'Kenku', 'Tortle', 'Warforged', 'Changeling', 'Firbolg',
               'Goblin', 'Hobgoblin', 'Kobold', 'Lizardfolk', 'Orc', 'Yuan-ti'];

const CLASSES = ['Barbarian', 'Bard', 'Cleric', 'Druid', 'Fighter', 'Monk', 'Paladin', 'Ranger', 'Rogue',
                 'Sorcerer', 'Warlock', 'Wizard', 'Artificer', 'Blood Hunter'];

const SPELLCASTING_CLASSES = {
    'Bard': 'full',
    'Cleric': 'full',
    'Druid': 'full',
    'Sorcerer': 'full',
    'Wizard': 'full',
    'Paladin': 'half',
    'Ranger': 'half',
    'Artificer': 'half',
    'Warlock': 'pact'
};

const SKILLS = [
    'Acrobatics', 'Animal Handling', 'Arcana', 'Athletics', 'Deception', 'History',
    'Insight', 'Intimidation', 'Investigation', 'Medicine', 'Nature', 'Perception',
    'Performance', 'Persuasion', 'Religion', 'Sleight of Hand', 'Stealth', 'Survival'
];

// Helper functions
function getProficiencyBonus(level) {
    return Math.ceil(level / 4) + 1;
}

function getAbilityModifier(score) {
    return Math.floor((score - 10) / 2);
}

function generateCharacterId() {
    return 'char_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

function getSpellSlotsByLevel(characterClass, level) {
    const classType = SPELLCASTING_CLASSES[characterClass];
    if (!classType) return null;

    // Spell slot progression tables
    const fullCaster = {
        1: [2], 2: [3], 3: [4,2], 4: [4,3], 5: [4,3,2],
        6: [4,3,3], 7: [4,3,3,1], 8: [4,3,3,2], 9: [4,3,3,3,1],
        10: [4,3,3,3,2], 11: [4,3,3,3,2,1], 12: [4,3,3,3,2,1],
        13: [4,3,3,3,2,1,1], 14: [4,3,3,3,2,1,1], 15: [4,3,3,3,2,1,1,1],
        16: [4,3,3,3,2,1,1,1], 17: [4,3,3,3,2,1,1,1,1],
        18: [4,3,3,3,3,1,1,1,1], 19: [4,3,3,3,3,2,1,1,1],
        20: [4,3,3,3,3,2,2,1,1]
    };

    const halfCaster = {
        1: null, 2: [2], 3: [3], 4: [3], 5: [4,2],
        6: [4,2], 7: [4,3], 8: [4,3], 9: [4,3,2],
        10: [4,3,2], 11: [4,3,3], 12: [4,3,3], 13: [4,3,3,1],
        14: [4,3,3,1], 15: [4,3,3,2], 16: [4,3,3,2], 17: [4,3,3,3,1],
        18: [4,3,3,3,1], 19: [4,3,3,3,2], 20: [4,3,3,3,2]
    };

    const pactMagic = {
        1: [1], 2: [2], 3: [2], 4: [2], 5: [2],
        6: [2], 7: [2], 8: [2], 9: [2], 10: [2],
        11: [3], 12: [3], 13: [3], 14: [3], 15: [3],
        16: [3], 17: [4], 18: [4], 19: [4], 20: [4]
    };

    let slots;
    if (classType === 'full') slots = fullCaster[level];
    else if (classType === 'half') slots = halfCaster[level];
    else if (classType === 'pact') slots = pactMagic[level];

    if (!slots) return null;

    const spellSlots = {};
    slots.forEach((count, idx) => {
        spellSlots[idx + 1] = { max: count, used: 0 };
    });

    return spellSlots;
}

// Create default character object
function createDefaultCharacter() {
    return {
        id: generateCharacterId(),
        name: 'New Character',
        race: 'Human',
        class: 'Fighter',
        level: 1,
        maxHP: 10,
        currentHP: 10,
        tempHP: 0,
        ac: 10,
        speed: 30,
        initiative: 0,
        proficiencyBonus: 2,
        abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
        savingThrows: {},
        skills: [],
        spellSlots: null,
        spellcastingAbility: '',
        spellSaveDC: 0,
        spellAttackBonus: 0,
        knownSpells: [],
        equipment: [],
        features: [],
        conditions: [],
        deathSaves: { successes: 0, failures: 0 },
        notes: '',
        portraitColor: '#' + Math.floor(Math.random()*16777215).toString(16)
    };
}

// Enhanced Party Panel Rendering
function renderPartyPanel() {
    const content = document.getElementById('toolPanelContent');

    let html = `
        <div style="display: flex; gap: 8px; margin-bottom: 15px;">
            <button onclick="showAddCharacterModal()"
                    style="flex: 1; padding: 12px; background: var(--accent-green); border: none; color: white;
                           border-radius: 6px; cursor: pointer; font-family: 'Cinzel', serif; font-size: 1em;">
                + Add Character
            </button>
            <button onclick="showImportPDFModal()"
                    style="flex: 1; padding: 12px; background: var(--accent-blue); border: none; color: white;
                           border-radius: 6px; cursor: pointer; font-family: 'Cinzel', serif; font-size: 1em;">
                📄 Import PDF
            </button>
        </div>
    `;

    if (partyMembers.length === 0) {
        html += `
            <div style="text-align: center; padding: 60px 20px; color: var(--text-muted);">
                <div style="font-size: 3em; margin-bottom: 15px;">👥</div>
                <h3 style="font-family: 'Cinzel', serif; color: var(--accent-gold); margin-bottom: 10px;">No Party Members</h3>
                <p>Add characters to start building your adventuring party.</p>
            </div>
        `;
    } else {
        html += '<div style="display: flex; flex-direction: column; gap: 12px;">';
        partyMembers.forEach((char, index) => {
            html += renderPartyMemberCard(char, index);
        });
        html += '</div>';
    }

    content.innerHTML = html;
}

function renderPartyMemberCard(char, index) {
    const hpPercent = Math.max(0, (char.currentHP / char.maxHP) * 100);
    const hpColor = hpPercent > 50 ? 'var(--accent-green)' : hpPercent > 25 ? '#facc15' : 'var(--accent-red)';
    const spellSlotsUsed = char.spellSlots ?
        Object.values(char.spellSlots).reduce((sum, slot) => sum + slot.used, 0) : 0;
    const spellSlotsTotal = char.spellSlots ?
        Object.values(char.spellSlots).reduce((sum, slot) => sum + slot.max, 0) : 0;

    return `
        <div style="background: rgba(0,0,0,0.3); border: 2px solid var(--border-gold); border-radius: 10px;
                    padding: 12px; transition: all 0.2s; cursor: pointer;"
             onclick="showPartyMemberDetail(${index})"
             onmouseover="this.style.borderColor='var(--accent-gold)'"
             onmouseout="this.style.borderColor='var(--border-gold)'">

            <!-- Header -->
            <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 10px;">
                <div style="flex: 1;">
                    <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 4px;">
                        <div style="width: 12px; height: 12px; border-radius: 50%; background: ${char.portraitColor};"></div>
                        <h3 style="font-family: 'Cinzel', serif; color: var(--accent-gold); margin: 0; font-size: 1.15em;">
                            ${char.name}
                        </h3>
                    </div>
                    <div style="font-size: 0.9em; color: var(--text-muted);">
                        ${char.race} ${char.class} ${char.level}
                    </div>
                </div>
                <div style="display: flex; gap: 6px;">
                    <button onclick="event.stopPropagation(); partyDamage(${index})"
                            style="padding: 6px 12px; background: var(--accent-red); border: none; color: white;
                                   border-radius: 4px; cursor: pointer; font-size: 0.85em;">−HP</button>
                    <button onclick="event.stopPropagation(); partyHeal(${index})"
                            style="padding: 6px 12px; background: var(--accent-green); border: none; color: white;
                                   border-radius: 4px; cursor: pointer; font-size: 0.85em;">+HP</button>
                </div>
            </div>

            <!-- HP Bar -->
            <div style="margin-bottom: 10px;">
                <div style="display: flex; justify-content: space-between; font-size: 0.85em; margin-bottom: 4px;">
                    <span>HP: ${char.currentHP}/${char.maxHP} ${char.tempHP > 0 ? `(+${char.tempHP} temp)` : ''}</span>
                    <span>AC: ${char.ac}</span>
                </div>
                <div style="height: 8px; background: rgba(0,0,0,0.5); border-radius: 4px; overflow: hidden;">
                    <div style="height: 100%; width: ${hpPercent}%; background: ${hpColor}; transition: width 0.3s;"></div>
                </div>
            </div>

            <!-- Stats Row -->
            <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; font-size: 0.85em; margin-bottom: 10px;">
                <div style="text-align: center; padding: 4px; background: rgba(0,0,0,0.3); border-radius: 4px;">
                    <div style="color: var(--text-muted); font-size: 0.8em;">STR</div>
                    <div style="font-weight: 600;">${char.abilities.str} (${getAbilityModifier(char.abilities.str) >= 0 ? '+' : ''}${getAbilityModifier(char.abilities.str)})</div>
                </div>
                <div style="text-align: center; padding: 4px; background: rgba(0,0,0,0.3); border-radius: 4px;">
                    <div style="color: var(--text-muted); font-size: 0.8em;">DEX</div>
                    <div style="font-weight: 600;">${char.abilities.dex} (${getAbilityModifier(char.abilities.dex) >= 0 ? '+' : ''}${getAbilityModifier(char.abilities.dex)})</div>
                </div>
                <div style="text-align: center; padding: 4px; background: rgba(0,0,0,0.3); border-radius: 4px;">
                    <div style="color: var(--text-muted); font-size: 0.8em;">CON</div>
                    <div style="font-weight: 600;">${char.abilities.con} (${getAbilityModifier(char.abilities.con) >= 0 ? '+' : ''}${getAbilityModifier(char.abilities.con)})</div>
                </div>
                <div style="text-align: center; padding: 4px; background: rgba(0,0,0,0.3); border-radius: 4px;">
                    <div style="color: var(--text-muted); font-size: 0.8em;">Speed</div>
                    <div style="font-weight: 600;">${char.speed} ft</div>
                </div>
            </div>

            ${char.spellSlots ? `
                <div style="font-size: 0.85em; color: var(--text-muted); margin-bottom: 6px;">
                    Spell Slots: ${spellSlotsTotal - spellSlotsUsed}/${spellSlotsTotal} available
                </div>
            ` : ''}

            <!-- Quick Actions -->
            <div style="display: flex; gap: 6px; margin-top: 10px;">
                <button onclick="event.stopPropagation(); shortRest(${index})"
                        style="flex: 1; padding: 6px; background: rgba(59,130,246,0.2); border: 1px solid #3b82f6;
                               color: #3b82f6; border-radius: 4px; cursor: pointer; font-size: 0.8em;">
                    Short Rest
                </button>
                <button onclick="event.stopPropagation(); longRest(${index})"
                        style="flex: 1; padding: 6px; background: rgba(139,92,246,0.2); border: 1px solid #8b5cf6;
                               color: #8b5cf6; border-radius: 4px; cursor: pointer; font-size: 0.8em;">
                    Long Rest
                </button>
            </div>
        </div>
    `;
}

// Character Creation/Edit Modal
function showAddCharacterModal() {
    const char = createDefaultCharacter();
    showCharacterFormModal(char, -1);
}

function editPartyMember(index) {
    const char = partyMembers[index];
    showCharacterFormModal(char, index);
}

function showCharacterFormModal(char, index) {
    const isEdit = index >= 0;

    const modal = document.createElement('div');
    modal.className = 'detail-modal';
    modal.onclick = (e) => { if (e.target === modal) modal.remove(); };

    modal.innerHTML = `
        <div class="detail-modal-content" style="max-width: 700px; max-height: 85vh; overflow-y: auto;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                <h2 style="font-family: 'Cinzel', serif; color: var(--accent-gold); margin: 0;">
                    ${isEdit ? 'Edit' : 'Create'} Character
                </h2>
                <button onclick="this.closest('.detail-modal').remove()"
                        style="background: none; border: none; color: var(--text-primary); font-size: 1.5em;
                               cursor: pointer; padding: 0 10px;">×</button>
            </div>

            <form id="characterForm" style="display: flex; flex-direction: column; gap: 20px;">
                <!-- Basic Info -->
                <div style="background: rgba(0,0,0,0.3); padding: 15px; border-radius: 8px;">
                    <h3 style="font-family: 'Cinzel', serif; color: var(--accent-gold); font-size: 1em; margin-bottom: 12px;">Basic Information</h3>
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
                        <div>
                            <label style="display: block; margin-bottom: 4px; font-size: 0.9em; color: var(--text-muted);">Name</label>
                            <input type="text" id="charName" value="${char.name}" required
                                   style="width: 100%; padding: 8px; background: rgba(0,0,0,0.5); border: 1px solid var(--border-gold);
                                          color: var(--text-primary); border-radius: 4px;">
                        </div>
                        <div>
                            <label style="display: block; margin-bottom: 4px; font-size: 0.9em; color: var(--text-muted);">Race</label>
                            <select id="charRace" style="width: 100%; padding: 8px; background: rgba(0,0,0,0.5);
                                                         border: 1px solid var(--border-gold); color: var(--text-primary); border-radius: 4px;">
                                ${RACES.map(r => `<option value="${r}" ${r === char.race ? 'selected' : ''}>${r}</option>`).join('')}
                            </select>
                        </div>
                        <div>
                            <label style="display: block; margin-bottom: 4px; font-size: 0.9em; color: var(--text-muted);">Class</label>
                            <select id="charClass" onchange="updateSpellSlots()"
                                    style="width: 100%; padding: 8px; background: rgba(0,0,0,0.5);
                                           border: 1px solid var(--border-gold); color: var(--text-primary); border-radius: 4px;">
                                ${CLASSES.map(c => `<option value="${c}" ${c === char.class ? 'selected' : ''}>${c}</option>`).join('')}
                            </select>
                        </div>
                        <div>
                            <label style="display: block; margin-bottom: 4px; font-size: 0.9em; color: var(--text-muted);">Level</label>
                            <input type="number" id="charLevel" value="${char.level}" min="1" max="20" onchange="updateProfBonus(); updateSpellSlots();"
                                   style="width: 100%; padding: 8px; background: rgba(0,0,0,0.5); border: 1px solid var(--border-gold);
                                          color: var(--text-primary); border-radius: 4px;">
                        </div>
                    </div>
                </div>

                <!-- Combat Stats -->
                <div style="background: rgba(0,0,0,0.3); padding: 15px; border-radius: 8px;">
                    <h3 style="font-family: 'Cinzel', serif; color: var(--accent-gold); font-size: 1em; margin-bottom: 12px;">Combat Stats</h3>
                    <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px;">
                        <div>
                            <label style="display: block; margin-bottom: 4px; font-size: 0.9em; color: var(--text-muted);">Max HP</label>
                            <input type="number" id="charMaxHP" value="${char.maxHP}" min="1"
                                   style="width: 100%; padding: 8px; background: rgba(0,0,0,0.5); border: 1px solid var(--border-gold);
                                          color: var(--text-primary); border-radius: 4px;">
                        </div>
                        <div>
                            <label style="display: block; margin-bottom: 4px; font-size: 0.9em; color: var(--text-muted);">AC</label>
                            <input type="number" id="charAC" value="${char.ac}" min="1"
                                   style="width: 100%; padding: 8px; background: rgba(0,0,0,0.5); border: 1px solid var(--border-gold);
                                          color: var(--text-primary); border-radius: 4px;">
                        </div>
                        <div>
                            <label style="display: block; margin-bottom: 4px; font-size: 0.9em; color: var(--text-muted);">Speed (ft)</label>
                            <input type="number" id="charSpeed" value="${char.speed}" min="0"
                                   style="width: 100%; padding: 8px; background: rgba(0,0,0,0.5); border: 1px solid var(--border-gold);
                                          color: var(--text-primary); border-radius: 4px;">
                        </div>
                        <div>
                            <label style="display: block; margin-bottom: 4px; font-size: 0.9em; color: var(--text-muted);">Init Bonus</label>
                            <input type="number" id="charInitiative" value="${char.initiative}"
                                   style="width: 100%; padding: 8px; background: rgba(0,0,0,0.5); border: 1px solid var(--border-gold);
                                          color: var(--text-primary); border-radius: 4px;">
                        </div>
                    </div>
                    <div style="margin-top: 8px; font-size: 0.85em; color: var(--text-muted);">
                        Proficiency Bonus: +<span id="profBonusDisplay">${getProficiencyBonus(char.level)}</span>
                    </div>
                </div>

                <!-- Ability Scores -->
                <div style="background: rgba(0,0,0,0.3); padding: 15px; border-radius: 8px;">
                    <h3 style="font-family: 'Cinzel', serif; color: var(--accent-gold); font-size: 1em; margin-bottom: 12px;">Ability Scores</h3>
                    <div style="display: grid; grid-template-columns: repeat(6, 1fr); gap: 10px;">
                        ${Object.keys(char.abilities).map(ability => `
                            <div style="text-align: center;">
                                <label style="display: block; margin-bottom: 4px; font-size: 0.85em; color: var(--text-muted); text-transform: uppercase;">
                                    ${ability}
                                </label>
                                <input type="number" id="char${ability.toUpperCase()}" value="${char.abilities[ability]}" min="1" max="30"
                                       style="width: 100%; padding: 8px; background: rgba(0,0,0,0.5); border: 1px solid var(--border-gold);
                                              color: var(--text-primary); border-radius: 4px; text-align: center;">
                            </div>
                        `).join('')}
                    </div>
                </div>

                <!-- Buttons -->
                <div style="display: flex; gap: 10px;">
                    <button type="button" onclick="this.closest('.detail-modal').remove()"
                            style="flex: 1; padding: 12px; background: rgba(239,68,68,0.2); border: 1px solid var(--accent-red);
                                   color: var(--accent-red); border-radius: 6px; cursor: pointer; font-family: 'Cinzel', serif;">
                        Cancel
                    </button>
                    <button type="submit"
                            style="flex: 2; padding: 12px; background: var(--accent-gold); border: none; color: #1a1a1a;
                                   border-radius: 6px; cursor: pointer; font-family: 'Cinzel', serif; font-size: 1em; font-weight: 600;">
                        ${isEdit ? 'Update' : 'Create'} Character
                    </button>
                </div>
            </form>
        </div>
    `;

    // Form submission
    modal.querySelector('#characterForm').onsubmit = (e) => {
        e.preventDefault();

        const formData = {
            id: char.id,
            name: document.getElementById('charName').value.trim(),
            race: document.getElementById('charRace').value,
            class: document.getElementById('charClass').value,
            level: parseInt(document.getElementById('charLevel').value),
            maxHP: parseInt(document.getElementById('charMaxHP').value),
            currentHP: isEdit ? char.currentHP : parseInt(document.getElementById('charMaxHP').value),
            tempHP: isEdit ? char.tempHP : 0,
            ac: parseInt(document.getElementById('charAC').value),
            speed: parseInt(document.getElementById('charSpeed').value),
            initiative: parseInt(document.getElementById('charInitiative').value),
            proficiencyBonus: getProficiencyBonus(parseInt(document.getElementById('charLevel').value)),
            abilities: {
                str: parseInt(document.getElementById('charSTR').value),
                dex: parseInt(document.getElementById('charDEX').value),
                con: parseInt(document.getElementById('charCON').value),
                int: parseInt(document.getElementById('charINT').value),
                wis: parseInt(document.getElementById('charWIS').value),
                cha: parseInt(document.getElementById('charCHA').value)
            },
            savingThrows: isEdit ? char.savingThrows : {},
            skills: isEdit ? char.skills : [],
            spellSlots: getSpellSlotsByLevel(document.getElementById('charClass').value, parseInt(document.getElementById('charLevel').value)),
            spellcastingAbility: isEdit ? char.spellcastingAbility : '',
            spellSaveDC: isEdit ? char.spellSaveDC : 0,
            spellAttackBonus: isEdit ? char.spellAttackBonus : 0,
            knownSpells: isEdit ? char.knownSpells : [],
            equipment: isEdit ? char.equipment : [],
            features: isEdit ? char.features : [],
            conditions: isEdit ? char.conditions : [],
            deathSaves: isEdit ? char.deathSaves : { successes: 0, failures: 0 },
            notes: isEdit ? char.notes : '',
            portraitColor: char.portraitColor
        };

        if (isEdit) {
            partyMembers[index] = formData;
            savePartyMembers(index);
        } else {
            partyMembers.push(formData);
            savePartyMembers(partyMembers.length - 1); // Pass the new character's index
        }

        renderPartyPanel();
        modal.remove();
        showToast(`${formData.name} ${isEdit ? 'updated' : 'added'}!`, 'success');
    };

    // Helper functions for modal
    window.updateProfBonus = () => {
        const level = parseInt(document.getElementById('charLevel').value);
        document.getElementById('profBonusDisplay').textContent = getProficiencyBonus(level);
    };

    window.updateSpellSlots = () => {
        // Just recalculate when form is submitted
    };

    document.body.appendChild(modal);
}

// Party Member Detail View (Full Character Sheet)
function showPartyMemberDetail(index) {
    const char = partyMembers[index];

    const modal = document.createElement('div');
    modal.className = 'detail-modal';
    modal.onclick = (e) => { if (e.target === modal) modal.remove(); };

    modal.innerHTML = `
        <div class="detail-modal-content" style="max-width: 900px; max-height: 90vh; overflow-y: auto;">
            <!-- Header -->
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;
                        padding-bottom: 15px; border-bottom: 2px solid var(--border-gold);">
                <div style="display: flex; align-items: center; gap: 15px;">
                    <div style="width: 20px; height: 20px; border-radius: 50%; background: ${char.portraitColor};"></div>
                    <div>
                        <h2 style="font-family: 'Cinzel', serif; color: var(--accent-gold); margin: 0; font-size: 1.5em;">
                            ${char.name}
                        </h2>
                        <div style="font-size: 0.95em; color: var(--text-muted);">
                            ${char.race} ${char.class} - Level ${char.level} (Proficiency +${char.proficiencyBonus})
                        </div>
                    </div>
                </div>
                <div style="display: flex; gap: 10px;">
                    <button onclick="editPartyMember(${index})"
                            style="padding: 8px 16px; background: var(--accent-blue); border: none; color: white;
                                   border-radius: 4px; cursor: pointer; font-size: 0.9em;">Edit</button>
                    <button onclick="this.closest('.detail-modal').remove()"
                            style="background: none; border: none; color: var(--text-primary); font-size: 1.5em;
                                   cursor: pointer; padding: 0 10px;">×</button>
                </div>
            </div>

            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px;">
                <!-- Left Column -->
                <div style="display: flex; flex-direction: column; gap: 15px;">
                    ${renderHPSection(char, index)}
                    ${renderAbilityScores(char, index)}
                    ${renderSavingThrows(char, index)}
                    ${renderSkills(char, index)}
                </div>

                <!-- Right Column -->
                <div style="display: flex; flex-direction: column; gap: 15px;">
                    ${renderCombatStats(char)}
                    ${char.spellSlots ? renderSpellSlots(char, index) : ''}
                    ${renderEquipment(char, index)}
                    ${renderFeatures(char, index)}
                    ${renderConditions(char, index)}
                    ${renderNotes(char, index)}
                </div>
            </div>

            <!-- Actions Footer -->
            <div style="display: flex; gap: 10px; margin-top: 20px; padding-top: 15px; border-top: 1px solid var(--border-gold);">
                <button onclick="shortRest(${index}); this.closest('.detail-modal').remove();"
                        style="flex: 1; padding: 10px; background: rgba(59,130,246,0.2); border: 1px solid #3b82f6;
                               color: #3b82f6; border-radius: 6px; cursor: pointer; font-family: 'Cinzel', serif;">
                    Short Rest
                </button>
                <button onclick="longRest(${index}); this.closest('.detail-modal').remove();"
                        style="flex: 1; padding: 10px; background: rgba(139,92,246,0.2); border: 1px solid #8b5cf6;
                               color: #8b5cf6; border-radius: 6px; cursor: pointer; font-family: 'Cinzel', serif;">
                    Long Rest
                </button>
                <button onclick="if(confirm('Delete ${char.name}?')) { partyMembers.splice(${index}, 1); savePartyMembers(); renderPartyPanel(); this.closest('.detail-modal').remove(); }"
                        style="flex: 1; padding: 10px; background: rgba(239,68,68,0.2); border: 1px solid var(--accent-red);
                               color: var(--accent-red); border-radius: 6px; cursor: pointer; font-family: 'Cinzel', serif;">
                    Delete Character
                </button>
            </div>
        </div>
    `;

    document.body.appendChild(modal);
}

function renderHPSection(char, index) {
    const hpPercent = Math.max(0, (char.currentHP / char.maxHP) * 100);
    const hpColor = hpPercent > 50 ? 'var(--accent-green)' : hpPercent > 25 ? '#facc15' : 'var(--accent-red)';

    return `
        <div class="char-sheet-section">
            <h3>Hit Points</h3>
            <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 10px;">
                <button onclick="adjustPartyHP(${index}, -1)" style="width: 35px; height: 35px; background: var(--accent-red);
                               border: none; color: white; border-radius: 4px; cursor: pointer; font-size: 1.2em;">−</button>
                <div style="flex: 1; text-align: center;">
                    <div style="font-size: 1.5em; font-weight: 700; color: ${char.currentHP <= 0 ? 'var(--accent-red)' : 'var(--text-primary)'};">
                        ${char.currentHP} / ${char.maxHP}
                    </div>
                    ${char.tempHP > 0 ? `<div style="font-size: 0.9em; color: #3b82f6;">+${char.tempHP} temp HP</div>` : ''}
                </div>
                <button onclick="adjustPartyHP(${index}, 1)" style="width: 35px; height: 35px; background: var(--accent-green);
                               border: none; color: white; border-radius: 4px; cursor: pointer; font-size: 1.2em;">+</button>
            </div>
            <div style="height: 12px; background: rgba(0,0,0,0.5); border-radius: 6px; overflow: hidden; margin-bottom: 10px;">
                <div style="height: 100%; width: ${hpPercent}%; background: ${hpColor}; transition: width 0.3s;"></div>
            </div>
            <div style="display: flex; gap: 6px;">
                <button onclick="promptPartyDamage(${index})" style="flex: 1; padding: 6px; background: rgba(239,68,68,0.2);
                               border: 1px solid var(--accent-red); color: var(--accent-red); border-radius: 4px; cursor: pointer; font-size: 0.85em;">
                    Take Damage
                </button>
                <button onclick="promptPartyHeal(${index})" style="flex: 1; padding: 6px; background: rgba(34,197,94,0.2);
                               border: 1px solid var(--accent-green); color: var(--accent-green); border-radius: 4px; cursor: pointer; font-size: 0.85em;">
                    Heal
                </button>
                <button onclick="promptTempHP(${index})" style="flex: 1; padding: 6px; background: rgba(59,130,246,0.2);
                               border: 1px solid #3b82f6; color: #3b82f6; border-radius: 4px; cursor: pointer; font-size: 0.85em;">
                    Temp HP
                </button>
            </div>
        </div>
    `;
}

function renderAbilityScores(char, index) {
    return `
        <div class="char-sheet-section">
            <h3>Ability Scores</h3>
            <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px;">
                ${Object.entries(char.abilities).map(([ability, score]) => {
                    const mod = getAbilityModifier(score);
                    return `
                        <div onclick="rollAbilityCheck('${ability.toUpperCase()}', ${mod})"
                             style="text-align: center; padding: 10px; background: rgba(0,0,0,0.3); border: 1px solid var(--border-gold);
                                    border-radius: 6px; cursor: pointer; transition: all 0.2s;"
                             onmouseover="this.style.background='rgba(201,162,39,0.1)'"
                             onmouseout="this.style.background='rgba(0,0,0,0.3)'">
                            <div style="font-size: 0.75em; color: var(--text-muted); text-transform: uppercase;">${ability}</div>
                            <div style="font-size: 1.3em; font-weight: 700;">${mod >= 0 ? '+' : ''}${mod}</div>
                            <div style="font-size: 0.8em; color: var(--text-muted);">${score}</div>
                        </div>
                    `;
                }).join('')}
            </div>
        </div>
    `;
}

function renderSavingThrows(char, index) {
    const abilities = ['str', 'dex', 'con', 'int', 'wis', 'cha'];

    return `
        <div class="char-sheet-section">
            <h3>Saving Throws</h3>
            <div style="display: flex; flex-direction: column; gap: 4px;">
                ${abilities.map(ability => {
                    const mod = getAbilityModifier(char.abilities[ability]);
                    const isProficient = char.savingThrows[ability];
                    const total = mod + (isProficient ? char.proficiencyBonus : 0);

                    return `
                        <div onclick="rollSavingThrow('${ability.toUpperCase()}', ${total})"
                             style="display: flex; justify-content: space-between; align-items: center; padding: 6px 10px;
                                    background: rgba(0,0,0,0.3); border: 1px solid var(--border-gold); border-radius: 4px;
                                    cursor: pointer; transition: all 0.2s;"
                             onmouseover="this.style.background='rgba(201,162,39,0.1)'"
                             onmouseout="this.style.background='rgba(0,0,0,0.3)'">
                            <div style="display: flex; align-items: center; gap: 8px;">
                                <input type="checkbox" ${isProficient ? 'checked' : ''} onclick="event.stopPropagation(); toggleSavingThrow(${index}, '${ability}')"
                                       style="cursor: pointer;">
                                <span style="text-transform: uppercase; font-size: 0.9em;">${ability}</span>
                            </div>
                            <span style="font-weight: 600;">${total >= 0 ? '+' : ''}${total}</span>
                        </div>
                    `;
                }).join('')}
            </div>
        </div>
    `;
}

function renderSkills(char, index) {
    const skillAbilityMap = {
        'Acrobatics': 'dex', 'Animal Handling': 'wis', 'Arcana': 'int', 'Athletics': 'str',
        'Deception': 'cha', 'History': 'int', 'Insight': 'wis', 'Intimidation': 'cha',
        'Investigation': 'int', 'Medicine': 'wis', 'Nature': 'int', 'Perception': 'wis',
        'Performance': 'cha', 'Persuasion': 'cha', 'Religion': 'int', 'Sleight of Hand': 'dex',
        'Stealth': 'dex', 'Survival': 'wis'
    };

    return `
        <div class="char-sheet-section">
            <h3>Skills</h3>
            <div style="display: flex; flex-direction: column; gap: 3px; max-height: 300px; overflow-y: auto;">
                ${SKILLS.map(skill => {
                    const ability = skillAbilityMap[skill];
                    const mod = getAbilityModifier(char.abilities[ability]);
                    const isProficient = char.skills.includes(skill);
                    const total = mod + (isProficient ? char.proficiencyBonus : 0);

                    return `
                        <div onclick="rollSkillCheck('${skill}', ${total})"
                             style="display: flex; justify-content: space-between; align-items: center; padding: 4px 10px;
                                    background: rgba(0,0,0,0.2); border-radius: 3px; cursor: pointer; font-size: 0.9em;"
                             onmouseover="this.style.background='rgba(201,162,39,0.1)'"
                             onmouseout="this.style.background='rgba(0,0,0,0.2)'">
                            <div style="display: flex; align-items: center; gap: 8px;">
                                <input type="checkbox" ${isProficient ? 'checked' : ''} onclick="event.stopPropagation(); toggleSkill(${index}, '${skill}')"
                                       style="cursor: pointer;">
                                <span>${skill}</span>
                            </div>
                            <span style="font-weight: 600;">${total >= 0 ? '+' : ''}${total}</span>
                        </div>
                    `;
                }).join('')}
            </div>
        </div>
    `;
}

function renderCombatStats(char) {
    return `
        <div class="char-sheet-section">
            <h3>Combat Stats</h3>
            <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px;">
                <div style="text-align: center; padding: 15px; background: rgba(0,0,0,0.3); border: 1px solid var(--border-gold); border-radius: 6px;">
                    <div style="font-size: 0.8em; color: var(--text-muted); margin-bottom: 4px;">Armor Class</div>
                    <div style="font-size: 2em; font-weight: 700; color: var(--accent-gold);">${char.ac}</div>
                </div>
                <div style="text-align: center; padding: 15px; background: rgba(0,0,0,0.3); border: 1px solid var(--border-gold); border-radius: 6px;">
                    <div style="font-size: 0.8em; color: var(--text-muted); margin-bottom: 4px;">Initiative</div>
                    <div style="font-size: 2em; font-weight: 700; color: var(--accent-gold);">${char.initiative >= 0 ? '+' : ''}${char.initiative}</div>
                </div>
                <div style="text-align: center; padding: 15px; background: rgba(0,0,0,0.3); border: 1px solid var(--border-gold); border-radius: 6px;">
                    <div style="font-size: 0.8em; color: var(--text-muted); margin-bottom: 4px;">Speed</div>
                    <div style="font-size: 2em; font-weight: 700; color: var(--accent-gold);">${char.speed} ft</div>
                </div>
                <div style="text-align: center; padding: 15px; background: rgba(0,0,0,0.3); border: 1px solid var(--border-gold); border-radius: 6px;">
                    <div style="font-size: 0.8em; color: var(--text-muted); margin-bottom: 4px;">Prof. Bonus</div>
                    <div style="font-size: 2em; font-weight: 700; color: var(--accent-gold);">+${char.proficiencyBonus}</div>
                </div>
            </div>
        </div>
    `;
}

function renderSpellSlots(char, index) {
    if (!char.spellSlots) return '';

    return `
        <div class="char-sheet-section">
            <h3>Spell Slots</h3>
            ${Object.entries(char.spellSlots).map(([level, slots]) => `
                <div style="margin-bottom: 12px;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
                        <span style="font-size: 0.9em; color: var(--text-muted);">Level ${level}</span>
                        <span style="font-size: 0.85em;">${slots.max - slots.used}/${slots.max}</span>
                    </div>
                    <div style="display: flex; gap: 4px;">
                        ${Array.from({length: slots.max}, (_, i) => `
                            <div onclick="toggleSpellSlot(${index}, ${level}, ${i})"
                                 style="width: 20px; height: 20px; border-radius: 50%; cursor: pointer; transition: all 0.2s;
                                        ${i < (slots.max - slots.used) ?
                                          'background: var(--accent-gold); border: 2px solid var(--accent-gold);' :
                                          'background: transparent; border: 2px solid var(--border-gold);'}"
                                 onmouseover="this.style.transform='scale(1.1)'"
                                 onmouseout="this.style.transform='scale(1)'">
                            </div>
                        `).join('')}
                    </div>
                </div>
            `).join('')}
            <div style="display: flex; gap: 6px; margin-top: 10px;">
                <button onclick="restoreAllSpellSlots(${index})"
                        style="flex: 1; padding: 6px; background: rgba(139,92,246,0.2); border: 1px solid #8b5cf6;
                               color: #8b5cf6; border-radius: 4px; cursor: pointer; font-size: 0.85em;">
                    Restore All
                </button>
            </div>
        </div>
    `;
}

function renderEquipment(char, index) {
    const totalWeight = char.equipment.reduce((sum, item) => sum + (item.weight || 0) * (item.quantity || 1), 0);

    return `
        <div class="char-sheet-section">
            <h3>Equipment <span style="font-size: 0.8em; color: var(--text-muted); font-weight: normal;">(${totalWeight.toFixed(1)} lbs)</span></h3>
            <div style="max-height: 200px; overflow-y: auto; margin-bottom: 8px;">
                ${char.equipment.length === 0 ?
                    '<div style="text-align: center; padding: 20px; color: var(--text-muted); font-size: 0.9em;">No equipment</div>' :
                    char.equipment.map((item, itemIndex) => `
                        <div style="display: flex; justify-content: space-between; align-items: center; padding: 6px 10px;
                                    background: rgba(0,0,0,0.2); border-radius: 4px; margin-bottom: 4px;">
                            <div style="display: flex; align-items: center; gap: 8px; flex: 1;">
                                <input type="checkbox" ${item.equipped ? 'checked' : ''}
                                       onclick="toggleEquipped(${index}, ${itemIndex})" style="cursor: pointer;">
                                <span style="font-size: 0.9em;">${item.name} ${item.quantity > 1 ? `(×${item.quantity})` : ''}</span>
                            </div>
                            <button onclick="removeEquipment(${index}, ${itemIndex})"
                                    style="padding: 2px 6px; background: none; border: 1px solid var(--accent-red);
                                           color: var(--accent-red); border-radius: 3px; cursor: pointer; font-size: 0.75em;">Remove</button>
                        </div>
                    `).join('')
                }
            </div>
            <button onclick="addEquipmentPrompt(${index})"
                    style="width: 100%; padding: 8px; background: rgba(201,162,39,0.2); border: 1px solid var(--border-gold);
                           color: var(--accent-gold); border-radius: 4px; cursor: pointer; font-size: 0.85em;">
                + Add Item
            </button>
        </div>
    `;
}

function renderFeatures(char, index) {
    return `
        <div class="char-sheet-section">
            <h3>Features & Traits</h3>
            <div style="max-height: 150px; overflow-y: auto;">
                ${char.features.length === 0 ?
                    '<div style="text-align: center; padding: 20px; color: var(--text-muted); font-size: 0.9em;">No features</div>' :
                    char.features.map((feature, featureIndex) => `
                        <div style="padding: 8px; background: rgba(0,0,0,0.2); border-radius: 4px; margin-bottom: 6px;">
                            <div style="font-weight: 600; margin-bottom: 4px;">${feature.name}</div>
                            <div style="font-size: 0.85em; color: var(--text-muted);">${feature.description || ''}</div>
                        </div>
                    `).join('')
                }
            </div>
        </div>
    `;
}

function renderConditions(char, index) {
    return `
        <div class="char-sheet-section">
            <h3>Conditions</h3>
            <div style="display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 8px; min-height: 40px;">
                ${char.conditions.length === 0 ?
                    '<span style="color: var(--text-muted); font-size: 0.9em;">None</span>' :
                    char.conditions.map((condition, condIndex) => `
                        <span style="display: inline-flex; align-items: center; gap: 4px; padding: 4px 10px;
                                     background: rgba(250,204,21,0.2); border: 1px solid #facc15; color: #facc15;
                                     border-radius: 12px; font-size: 0.85em;">
                            ${condition}
                            <button onclick="removePartyCondition(${index}, ${condIndex})"
                                    style="background: none; border: none; color: #facc15; cursor: pointer; padding: 0;
                                           font-size: 1.1em; line-height: 1;">×</button>
                        </span>
                    `).join('')
                }
            </div>
            <button onclick="addPartyConditionPrompt(${index})"
                    style="width: 100%; padding: 6px; background: rgba(250,204,21,0.1); border: 1px solid #facc15;
                           color: #facc15; border-radius: 4px; cursor: pointer; font-size: 0.85em;">
                + Add Condition
            </button>
        </div>
    `;
}

function renderNotes(char, index) {
    return `
        <div class="char-sheet-section">
            <h3>Notes</h3>
            <textarea id="charNotes_${index}" onchange="saveCharacterNotes(${index}, this.value)"
                      style="width: 100%; min-height: 100px; padding: 10px; background: rgba(0,0,0,0.3);
                             border: 1px solid var(--border-gold); color: var(--text-primary); border-radius: 4px;
                             resize: vertical; font-family: 'Crimson Text', serif;"
                      placeholder="Character notes, backstory, goals...">${char.notes || ''}</textarea>
        </div>
    `;
}

// HP Management Functions
function partyDamage(index) {
    const amount = prompt('Damage amount:');
    if (!amount || isNaN(amount)) return;
    adjustPartyHP(index, -parseInt(amount));
}

function partyHeal(index) {
    const amount = prompt('Healing amount:');
    if (!amount || isNaN(amount)) return;
    adjustPartyHP(index, parseInt(amount));
}

function adjustPartyHP(index, amount) {
    const char = partyMembers[index];

    if (amount < 0) {
        // Taking damage - reduce temp HP first
        const damage = Math.abs(amount);
        if (char.tempHP > 0) {
            if (char.tempHP >= damage) {
                char.tempHP -= damage;
            } else {
                const remaining = damage - char.tempHP;
                char.tempHP = 0;
                char.currentHP = Math.max(0, char.currentHP - remaining);
            }
        } else {
            char.currentHP = Math.max(0, char.currentHP - damage);
        }
    } else {
        // Healing
        char.currentHP = Math.min(char.maxHP, char.currentHP + amount);
    }

    savePartyMembers(index);
    renderPartyPanel();
    showToast(`${char.name}: ${amount > 0 ? '+' : ''}${amount} HP`, amount > 0 ? 'success' : 'error');
}

function promptPartyDamage(index) {
    const amount = prompt('Damage amount:');
    if (!amount || isNaN(amount)) return;
    adjustPartyHP(index, -parseInt(amount));
    // Refresh the modal if it's open
    const modal = document.querySelector('.detail-modal');
    if (modal) {
        modal.remove();
        showPartyMemberDetail(index);
    }
}

function promptPartyHeal(index) {
    const amount = prompt('Healing amount:');
    if (!amount || isNaN(amount)) return;
    adjustPartyHP(index, parseInt(amount));
    const modal = document.querySelector('.detail-modal');
    if (modal) {
        modal.remove();
        showPartyMemberDetail(index);
    }
}

function promptTempHP(index) {
    const amount = prompt('Temporary HP amount:');
    if (!amount || isNaN(amount)) return;

    const char = partyMembers[index];
    // Temp HP doesn't stack, take the higher value
    char.tempHP = Math.max(char.tempHP, parseInt(amount));
    savePartyMembers(index);

    const modal = document.querySelector('.detail-modal');
    if (modal) {
        modal.remove();
        showPartyMemberDetail(index);
    }
    showToast(`${char.name} gained ${amount} temp HP`, 'info');
}

// Rest Functions
function shortRest(index) {
    const char = partyMembers[index];
    const hitDice = prompt(`${char.name} - How many hit dice to spend? (d${char.class === 'Barbarian' ? '12' : char.class === 'Fighter' || char.class === 'Paladin' ? '10' : char.class === 'Ranger' || char.class === 'Monk' ? '8' : '6'})`);

    if (!hitDice || isNaN(hitDice) || hitDice <= 0) return;

    const dieSize = char.class === 'Barbarian' ? 12 :
                    char.class === 'Fighter' || char.class === 'Paladin' || char.class === 'Ranger' ? 10 :
                    char.class === 'Monk' || char.class === 'Rogue' || char.class === 'Warlock' ? 8 : 6;

    let totalHealing = 0;
    for (let i = 0; i < hitDice; i++) {
        totalHealing += Math.floor(Math.random() * dieSize) + 1 + getAbilityModifier(char.abilities.con);
    }

    char.currentHP = Math.min(char.maxHP, char.currentHP + totalHealing);

    // Warlocks restore spell slots on short rest
    if (char.class === 'Warlock' && char.spellSlots) {
        Object.keys(char.spellSlots).forEach(level => {
            char.spellSlots[level].used = 0;
        });
    }

    savePartyMembers(index);
    renderPartyPanel();
    showToast(`${char.name} short rested and healed ${totalHealing} HP!`, 'success');
}

function longRest(index) {
    const char = partyMembers[index];

    // Restore HP to max
    char.currentHP = char.maxHP;

    // Clear temp HP
    char.tempHP = 0;

    // Restore all spell slots
    if (char.spellSlots) {
        Object.keys(char.spellSlots).forEach(level => {
            char.spellSlots[level].used = 0;
        });
    }

    // Reset death saves
    char.deathSaves = { successes: 0, failures: 0 };

    savePartyMembers(index);
    renderPartyPanel();
    showToast(`${char.name} completed a long rest!`, 'success');
}

// Spell Slot Management
function toggleSpellSlot(charIndex, level, slotIndex) {
    const char = partyMembers[charIndex];
    const slots = char.spellSlots[level];

    // If clicking on an available slot (left to right), use it
    // If clicking on a used slot, restore it
    const usedSlots = slots.used;
    const availableSlots = slots.max - usedSlots;

    if (slotIndex < availableSlots) {
        // Use a slot
        slots.used++;
    } else {
        // Restore a slot
        slots.used = Math.max(0, slots.used - 1);
    }

    savePartyMembers(charIndex);

    // Refresh the modal
    const modal = document.querySelector('.detail-modal');
    if (modal) {
        modal.remove();
        showPartyMemberDetail(charIndex);
    }
}

function restoreAllSpellSlots(charIndex) {
    const char = partyMembers[charIndex];
    if (char.spellSlots) {
        Object.keys(char.spellSlots).forEach(level => {
            char.spellSlots[level].used = 0;
        });
    }
    savePartyMembers(charIndex);

    const modal = document.querySelector('.detail-modal');
    if (modal) {
        modal.remove();
        showPartyMemberDetail(charIndex);
    }
    showToast(`${char.name}'s spell slots restored!`, 'success');
}

// Equipment Management
function addEquipmentPrompt(charIndex) {
    const name = prompt('Item name:');
    if (!name || !name.trim()) return;

    const quantity = parseInt(prompt('Quantity:', '1') || '1');
    const weight = parseFloat(prompt('Weight (lbs per item):', '0') || '0');

    const char = partyMembers[charIndex];
    char.equipment.push({
        name: name.trim(),
        quantity: quantity,
        weight: weight,
        equipped: false
    });

    savePartyMembers(charIndex);

    const modal = document.querySelector('.detail-modal');
    if (modal) {
        modal.remove();
        showPartyMemberDetail(charIndex);
    }
}

function removeEquipment(charIndex, itemIndex) {
    const char = partyMembers[charIndex];
    char.equipment.splice(itemIndex, 1);
    savePartyMembers(charIndex);

    const modal = document.querySelector('.detail-modal');
    if (modal) {
        modal.remove();
        showPartyMemberDetail(charIndex);
    }
}

function toggleEquipped(charIndex, itemIndex) {
    const char = partyMembers[charIndex];
    char.equipment[itemIndex].equipped = !char.equipment[itemIndex].equipped;
    savePartyMembers(charIndex);
}

// Skill and Saving Throw Management
function toggleSavingThrow(charIndex, ability) {
    const char = partyMembers[charIndex];
    if (char.savingThrows[ability]) {
        delete char.savingThrows[ability];
    } else {
        char.savingThrows[ability] = true;
    }
    savePartyMembers(charIndex);

    const modal = document.querySelector('.detail-modal');
    if (modal) {
        modal.remove();
        showPartyMemberDetail(charIndex);
    }
}

function toggleSkill(charIndex, skill) {
    const char = partyMembers[charIndex];
    const index = char.skills.indexOf(skill);
    if (index >= 0) {
        char.skills.splice(index, 1);
    } else {
        char.skills.push(skill);
    }
    savePartyMembers(charIndex);

    const modal = document.querySelector('.detail-modal');
    if (modal) {
        modal.remove();
        showPartyMemberDetail(charIndex);
    }
}

// Condition Management
function addPartyConditionPrompt(charIndex) {
    const condition = prompt('Condition name:');
    if (!condition || !condition.trim()) return;

    const char = partyMembers[charIndex];
    if (!char.conditions.includes(condition.trim())) {
        char.conditions.push(condition.trim());
        savePartyMembers(charIndex);

        const modal = document.querySelector('.detail-modal');
        if (modal) {
            modal.remove();
            showPartyMemberDetail(charIndex);
        }
    }
}

function removePartyCondition(charIndex, condIndex) {
    const char = partyMembers[charIndex];
    char.conditions.splice(condIndex, 1);
    savePartyMembers(charIndex);

    const modal = document.querySelector('.detail-modal');
    if (modal) {
        modal.remove();
        showPartyMemberDetail(charIndex);
    }
}

// Notes Management
function saveCharacterNotes(charIndex, notes) {
    partyMembers[charIndex].notes = notes;
    savePartyMembers(charIndex);
    showToast('Notes saved', 'success');
}

// Roll Functions
function rollAbilityCheck(ability, modifier) {
    const roll = Math.floor(Math.random() * 20) + 1;
    const total = roll + modifier;
    const resultText = roll === 20 ? 'CRITICAL!' : roll === 1 ? 'FUMBLE!' : '';
    showToast(`${ability} Check: ${roll} + ${modifier} = ${total} ${resultText}`, roll === 20 ? 'success' : roll === 1 ? 'error' : 'info');
}

function rollSavingThrow(ability, modifier) {
    const roll = Math.floor(Math.random() * 20) + 1;
    const total = roll + modifier;
    const resultText = roll === 20 ? 'CRITICAL SUCCESS!' : roll === 1 ? 'CRITICAL FAILURE!' : '';
    showToast(`${ability} Save: ${roll} + ${modifier} = ${total} ${resultText}`, roll === 20 ? 'success' : roll === 1 ? 'error' : 'info');
}

function rollSkillCheck(skill, modifier) {
    const roll = Math.floor(Math.random() * 20) + 1;
    const total = roll + modifier;
    const resultText = roll === 20 ? 'CRITICAL!' : roll === 1 ? 'FUMBLE!' : '';
    showToast(`${skill}: ${roll} + ${modifier} = ${total} ${resultText}`, roll === 20 ? 'success' : roll === 1 ? 'error' : 'info');
}

// PDF Import Placeholder
function showImportPDFModal() {
    showToast('PDF Import coming soon! For now, use the Add Character form.', 'info');
    // TODO: Implement PDF.js integration to parse D&D Beyond character sheets
}

// Persistence
function savePartyMembers(updatedCharIndex = null) {
    localStorage.setItem('dnd-party', JSON.stringify(partyMembers));

    // Sync to battle map if the function exists
    if (typeof window.syncPartyMemberToMap === 'function') {
        if (updatedCharIndex !== null && partyMembers[updatedCharIndex]) {
            // Sync specific character
            window.syncPartyMemberToMap(partyMembers[updatedCharIndex]);
        } else {
            // Sync all party members
            partyMembers.forEach(pc => window.syncPartyMemberToMap(pc));
        }
    }
}

// CSS for character sheets
const characterSheetCSS = `
    <style>
        .char-sheet-section {
            background: rgba(0,0,0,0.3);
            border: 1px solid var(--border-gold);
            border-radius: 8px;
            padding: 15px;
        }

        .char-sheet-section h3 {
            font-family: 'Cinzel', serif;
            color: var(--accent-gold);
            font-size: 1em;
            margin: 0 0 12px 0;
            padding-bottom: 8px;
            border-bottom: 1px solid var(--border-gold);
        }
    </style>
`;

// Add CSS to document if not already present
if (!document.getElementById('char-sheet-css')) {
    const style = document.createElement('style');
    style.id = 'char-sheet-css';
    style.textContent = characterSheetCSS.replace(/<\/?style>/g, '');
    document.head.appendChild(style);
}

// Expose functions to global scope for HTML onclick handlers
window.renderPartyPanel = renderPartyPanel;
window.showAddCharacterModal = showAddCharacterModal;
window.editPartyMember = editPartyMember;
window.showPartyMemberDetail = showPartyMemberDetail;
window.partyDamage = partyDamage;
window.partyHeal = partyHeal;
window.adjustPartyHP = adjustPartyHP;
window.promptPartyDamage = promptPartyDamage;
window.promptPartyHeal = promptPartyHeal;
window.promptTempHP = promptTempHP;
window.shortRest = shortRest;
window.longRest = longRest;
window.toggleSpellSlot = toggleSpellSlot;
window.restoreAllSpellSlots = restoreAllSpellSlots;
window.addEquipmentPrompt = addEquipmentPrompt;
window.removeEquipment = removeEquipment;
window.toggleEquipped = toggleEquipped;
window.toggleSavingThrow = toggleSavingThrow;
window.toggleSkill = toggleSkill;
window.addPartyConditionPrompt = addPartyConditionPrompt;
window.removePartyCondition = removePartyCondition;
window.saveCharacterNotes = saveCharacterNotes;
window.rollAbilityCheck = rollAbilityCheck;
window.rollSavingThrow = rollSavingThrow;
window.rollSkillCheck = rollSkillCheck;
window.showImportPDFModal = showImportPDFModal;
window.savePartyMembers = savePartyMembers;

console.log('✅ Party Management Module Loaded');
