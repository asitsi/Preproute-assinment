import type { Subject, SubTopic, Topic } from '@/types'

export function resolveSubjectId(
  subjects: Subject[],
  subjectValue: string,
): string {
  const byId = subjects.find((s) => s.id === subjectValue)
  if (byId) return byId.id
  const byName = subjects.find((s) => s.name === subjectValue)
  return byName?.id ?? subjectValue
}

export function resolveSubjectName(
  subjects: Subject[],
  subjectValue: string,
): string {
  const byId = subjects.find((s) => s.id === subjectValue)
  if (byId) return byId.name
  return subjectValue
}

export function resolveTopicIds(
  topics: Topic[],
  topicValues: string[],
): string[] {
  return topicValues.map((value) => {
    const byId = topics.find((t) => t.id === value)
    if (byId) return byId.id
    const byName = topics.find((t) => t.name === value)
    return byName?.id ?? value
  })
}

export function resolveTopicNames(
  topics: Topic[],
  topicValues: string[],
): string[] {
  return topicValues.map((value) => {
    const byId = topics.find((t) => t.id === value)
    if (byId) return byId.name
    return value
  })
}

export function resolveSubTopicIds(
  subTopics: SubTopic[],
  subTopicValues: string[],
): string[] {
  return subTopicValues.map((value) => {
    const byId = subTopics.find((s) => s.id === value)
    if (byId) return byId.id
    const byName = subTopics.find((s) => s.name === value)
    return byName?.id ?? value
  })
}
