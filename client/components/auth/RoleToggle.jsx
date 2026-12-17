const options = [
  { value: "user", label: "User" },
  { value: "admin", label: "Admin" },
];

const RoleToggle = ({ value, onChange, disabled, legend }) => (
  <fieldset className="mb-6" disabled={disabled}>
    <legend className="mb-2 text-sm font-medium text-slate-700">
      {legend}
    </legend>

    <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
      {options.map((option) => (
        <label
          key={option.value}
          className={`cursor-pointer rounded-lg px-3 py-2.5 text-center text-sm font-semibold transition has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-blue-500/20 ${
            value === option.value
              ? "bg-white text-blue-700 shadow-sm"
              : "text-slate-500 hover:text-slate-700"
          }`}
        >
          <input
            type="radio"
            name="role"
            value={option.value}
            checked={value === option.value}
            onChange={() => onChange(option.value)}
            className="sr-only"
          />
          {option.label}
        </label>
      ))}
    </div>
  </fieldset>
);

export default RoleToggle;