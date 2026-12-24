package com.workshop.service;
import com.workshop.error.ApiException;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
@Transactional
public abstract class CrudService<T> {
    protected final JpaRepository<T,Long> repository;
    protected CrudService(JpaRepository<T,Long> repository) { this.repository=repository; }
    protected abstract void assignId(T entity, Long id);
    protected abstract void validate(T entity, T existing, long id);
    protected void beforeDelete(T existing) {}
    protected void afterSave(T saved, T existing) {}
    @Transactional(readOnly=true) public List<T> list() { return repository.findAll(); }
    @Transactional(readOnly=true) public T get(long id) {
        return repository.findById(id).orElseThrow(() -> ApiException.missing("Record " + id + " was not found."));
    }
    public T create(T entity) { assignId(entity,null); validate(entity,null,0); T saved=repository.saveAndFlush(entity); afterSave(saved,null); return saved; }
    public T update(long id,T entity) {
        T existing=get(id); assignId(entity,id); validate(entity,existing,id);
        T saved=repository.saveAndFlush(entity); afterSave(saved,existing); return saved;
    }
    public void delete(long id) { T existing=get(id); beforeDelete(existing); repository.delete(existing); repository.flush(); }
}
