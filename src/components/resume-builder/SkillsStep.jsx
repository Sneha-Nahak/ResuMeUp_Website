import TextField from "../TextField";

const SkillsStep = ({ skills, onUpdate, onRemove, onAdd, active }) => (
  <section hidden={!active}>
    <h3>Skills</h3>
    {skills.map((skill, index) => (
      <div key={index} className="input-group skill-input-group">
        <TextField
          variant="builder"
          placeholder="Skill"
          value={skill}
          onChange={(event) => onUpdate(index, event.target.value)}
          onBlur={(event) => onUpdate(index, event.target.value.trim())}
        />
        <button className="delete-btn" type="button" onClick={() => onRemove(index)}>Delete</button>
      </div>
    ))}
    <button className="add-btn" type="button" onClick={onAdd} aria-label="Add skill" title="Add skill">+</button>
  </section>
);

export default SkillsStep;
