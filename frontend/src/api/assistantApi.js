import axiosClient from "./axiosClient";

function localDateString(date = new Date()) {
  const pad = (value) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export async function askAssistant(messages) {
  const { data } = await axiosClient.post("/api/assistant", { messages, today: localDateString() });
  return data;
}
